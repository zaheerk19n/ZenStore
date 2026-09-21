package com.zenstore.ai;

import com.zenstore.dto.AnalysisResult;
import com.zenstore.entity.Document;
import com.zenstore.enums.DocumentStatus;
import com.zenstore.repository.DocumentRepository;
import com.zenstore.service.AnalysisResultWriter;
import com.zenstore.storage.CloudinaryStorageService;
import com.zenstore.storage.CloudinaryStorageService.OpenedAsset;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClientException;

import java.io.IOException;
import java.io.InputStream;
import java.util.Locale;
import java.util.UUID;

@Component
public class DocumentAnalysisWorker {

    private static final Logger log =
            LoggerFactory.getLogger(DocumentAnalysisWorker.class);

    private final DocumentRepository documents;
    private final CloudinaryStorageService storage;
    private final AiServiceClient client;
    private final AnalysisResultWriter writer;
    private final int maxAttempts;

    public DocumentAnalysisWorker(
            DocumentRepository documents,
            CloudinaryStorageService storage,
            AiServiceClient client,
            AnalysisResultWriter writer,
            @Value("${app.ai.max-attempts:3}") int maxAttempts
    ) {
        this.documents = documents;
        this.storage = storage;
        this.client = client;
        this.writer = writer;
        this.maxAttempts = Math.max(1, maxAttempts);
    }

    /**
     * The AI service only needs the extension to select
     * the appropriate text extractor.
     * <p>
     * Real filenames are not sent to the AI service.
     */
    private static String safeFilename(String name) {

        if (name == null || name.isBlank()) {
            return "file";
        }

        int dot = name.lastIndexOf('.');

        String extension =
                dot < 0
                        ? ""
                        : name.substring(dot + 1)
                        .toLowerCase(Locale.ROOT);

        return extension.matches("[a-z0-9]{1,5}")
                ? "file." + extension
                : "file";
    }

    /**
     * Runs on the dedicated aiExecutor pool.
     * <p>
     * Must be invoked through the Spring proxy so that @Async is applied.
     */
    @Async("aiExecutor")
    public void run(UUID documentId) {

        Document doc = documents.findById(documentId).orElse(null);

        if (doc == null) {
            log.warn("Document {} no longer exists", documentId);
            return;
        }

        if (doc.getStatus() != DocumentStatus.PROCESSING) {
            log.debug(
                    "Skipping AI processing for document {} because status is {}",
                    documentId,
                    doc.getStatus()
            );
            return;
        }

        String publicId = doc.getCloudinaryPublicId();

        try {
            byte[] content = download(doc);

            AnalysisResult result = analyzeWithRetry(
                    safeFilename(doc.getName()),
                    doc.getMimeType(),
                    content
            );

            writer.applyResult(
                    documentId,
                    publicId,
                    result
            );

            log.info(
                    "Analyzed document {}: category={}",
                    documentId,
                    result.category()
            );

        } catch (Exception e) {

            log.warn(
                    "AI analysis failed for document {}: {}",
                    documentId,
                    e.toString()
            );

            writer.markFailed(
                    documentId,
                    publicId
            );
        }
    }

    private byte[] download(Document doc) throws IOException {

        OpenedAsset asset = storage.open(
                doc.getCloudinaryPublicId(),
                doc.getResourceType()
        );

        try (InputStream in = asset.stream()) {
            return in.readAllBytes();
        }
    }

    /**
     * Calls the AI service and retries transient failures.
     * <p>
     * 4xx responses fail immediately because they normally indicate
     * an invalid request or unsupported input.
     */
    private AnalysisResult analyzeWithRetry(
            String filename,
            String mimeType,
            byte[] content
    ) {

        RestClientException lastException = null;

        for (int attempt = 1; attempt <= maxAttempts; attempt++) {

            try {
                return client.analyze(
                        filename,
                        mimeType,
                        content
                );

            } catch (HttpClientErrorException e) {

                // Client-side errors are not normally retryable.
                throw e;

            } catch (RestClientException e) {

                lastException = e;

                if (attempt == maxAttempts) {
                    break;
                }

                log.info(
                        "AI service call failed (attempt {}/{}): {}",
                        attempt,
                        maxAttempts,
                        e.getMessage()
                );

                try {
                    Thread.sleep(2_000L * attempt);
                } catch (InterruptedException interrupted) {
                    Thread.currentThread().interrupt();
                    throw new IllegalStateException(
                            "AI processing interrupted",
                            interrupted
                    );
                }
            }
        }

        throw lastException != null
                ? lastException
                : new IllegalStateException(
                "AI service failed without an exception"
        );
    }
}