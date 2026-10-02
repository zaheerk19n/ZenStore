package com.zenstore.service;

import com.zenstore.ai.AiServiceClient;
import com.zenstore.dto.AnalysisResult;
import com.zenstore.entity.Document;
import com.zenstore.entity.DocumentKeyword;
import com.zenstore.enums.DocumentStatus;
import com.zenstore.enums.NotificationType;
import com.zenstore.repository.DocumentKeywordRepository;
import com.zenstore.repository.DocumentRepository;
import com.zenstore.storage.CloudinaryStorageService;
import com.zenstore.storage.CloudinaryStorageService.OpenedAsset;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class DocumentProcessingService {

    private static final Logger log =
            LoggerFactory.getLogger(DocumentProcessingService.class);

    private static final int MAX_KEYWORDS = 20;

    private final DocumentRepository documentRepository;
    private final DocumentKeywordRepository keywordRepository;
    private final CloudinaryStorageService storage;
    private final AiServiceClient aiClient;
    private final TransactionTemplate tx;
    private final NotificationService notificationService;

    public DocumentProcessingService(
            DocumentRepository documentRepository,
            DocumentKeywordRepository keywordRepository,
            CloudinaryStorageService storage,
            AiServiceClient aiClient,
            TransactionTemplate tx,
            NotificationService notificationService
    ) {
        this.documentRepository = documentRepository;
        this.keywordRepository = keywordRepository;
        this.storage = storage;
        this.aiClient = aiClient;
        this.tx = tx;
        this.notificationService = notificationService;
    }

    public boolean isEnabled() {
        return aiClient.isEnabled();
    }

    /**
     * Recover documents that were still PROCESSING when the application
     * was stopped or restarted.
     */
    @EventListener(ApplicationReadyEvent.class)
    public void recoverInterruptedDocuments() {

        List<Document> processingDocuments =
                documentRepository.findByStatus(DocumentStatus.PROCESSING);

        if (processingDocuments.isEmpty()) {
            log.info("No interrupted AI processing jobs found.");
            return;
        }

        log.info(
                "Found {} documents requiring AI processing recovery.",
                processingDocuments.size()
        );

        for (Document doc : processingDocuments) {

            if (aiClient.isEnabled()) {

                log.info(
                        "Recovering AI processing for document {}",
                        doc.getId()
                );

                processAsync(doc.getId());

            } else {

                log.info(
                        "AI service disabled. Marking document {} as FAILED.",
                        doc.getId()
                );

                markFailed(
                        doc.getId(),
                        doc.getCloudinaryPublicId()
                );
            }
        }
    }

    /**
     * Must be called from another bean so the @Async proxy applies.
     */
    @Async("aiExecutor")
    public void processAsync(UUID documentId) {

        Document doc =
                documentRepository.findById(documentId).orElse(null);

        if (doc == null
                || doc.getStatus() != DocumentStatus.PROCESSING) {
            return;
        }

        String publicId = doc.getCloudinaryPublicId();

        try {

            byte[] content = download(doc);

            AnalysisResult result =
                    aiClient.analyze(
                            doc.getName(),
                            doc.getMimeType(),
                            content
                    );

            boolean applied =
                    applyResult(
                            documentId,
                            publicId,
                            result
                    );

            if (applied) {

                notificationService.create(
                        doc.getOwnerId(),
                        null,
                        NotificationType.AI_ANALYSIS_COMPLETED,
                        "AI Analysis Completed",
                        doc.getName()
                                + " has been analyzed successfully.",
                        doc.getId()
                );
            }

        } catch (Exception e) {

            log.warn(
                    "AI processing failed for document {}",
                    documentId,
                    e
            );

            boolean failed =
                    markFailed(
                            documentId,
                            publicId
                    );

            if (failed) {

                notificationService.create(
                        doc.getOwnerId(),
                        null,
                        NotificationType.AI_ANALYSIS_FAILED,
                        "AI Analysis Failed",
                        "AI processing failed for "
                                + doc.getName()
                                + ".",
                        doc.getId()
                );
            }
        }
    }

    /**
     * Marks a PROCESSING document as FAILED unless its file
     * has changed since processing started.
     */
    public boolean markFailed(
            UUID documentId,
            String expectedPublicId
    ) {

        final boolean[] changed = {false};

        tx.executeWithoutResult(status ->
                documentRepository.findById(documentId)
                        .ifPresent(doc -> {

                            if (doc.getStatus() == DocumentStatus.PROCESSING
                                    && doc.getCloudinaryPublicId()
                                    .equals(expectedPublicId)) {

                                doc.setStatus(DocumentStatus.FAILED);

                                documentRepository.save(doc);

                                changed[0] = true;
                            }
                        })
        );

        return changed[0];
    }

    private byte[] download(Document doc) throws IOException {

        OpenedAsset asset =
                storage.open(
                        doc.getCloudinaryPublicId(),
                        doc.getResourceType()
                );

        try (InputStream in = asset.stream()) {
            return in.readAllBytes();
        }
    }

    /**
     * Applies the AI result only when the processed file is still
     * the current version.
     *
     * @return true when the result was actually applied
     */
    private boolean applyResult(
            UUID documentId,
            String processedPublicId,
            AnalysisResult result
    ) {

        final boolean[] applied = {false};

        tx.executeWithoutResult(status -> {

            Document doc =
                    documentRepository
                            .findById(documentId)
                            .orElse(null);

            if (doc == null
                    || !doc.getCloudinaryPublicId()
                    .equals(processedPublicId)) {

                return;
            }

            doc.setCategory(
                    cleanCategory(result.category())
            );

            doc.setStatus(DocumentStatus.READY);

            documentRepository.save(doc);

            keywordRepository.deleteByDocumentId(documentId);

            keywordRepository.saveAll(
                    cleanKeywords(documentId, result)
            );

            applied[0] = true;
        });

        return applied[0];
    }

    private static String cleanCategory(String raw) {

        if (raw == null) {
            return null;
        }

        String category = raw.trim();

        if (category.isEmpty()) {
            return null;
        }

        return category.length() > 100
                ? category.substring(0, 100)
                : category;
    }

    private static List<DocumentKeyword> cleanKeywords(
            UUID documentId,
            AnalysisResult result
    ) {

        List<DocumentKeyword> rows = new ArrayList<>();

        if (result.keywords() == null) {
            return rows;
        }

        Set<String> seen = new HashSet<>();

        for (AnalysisResult.Keyword k : result.keywords()) {

            if (k == null || k.keyword() == null) {
                continue;
            }

            String text = k.keyword().trim();

            if (text.isEmpty()
                    || text.length() > 100
                    || !seen.add(
                    text.toLowerCase(Locale.ROOT)
            )) {
                continue;
            }

            DocumentKeyword row = new DocumentKeyword();

            row.setDocumentId(documentId);
            row.setKeyword(text);
            row.setScore(k.score());

            rows.add(row);

            if (rows.size() >= MAX_KEYWORDS) {
                break;
            }
        }

        return rows;
    }
}