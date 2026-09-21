package com.zenstore.service;

import com.zenstore.ai.AiServiceClient;
import com.zenstore.dto.AnalysisResult;
import com.zenstore.entity.Document;
import com.zenstore.enums.DocumentStatus;
import com.zenstore.repository.DocumentRepository;
import com.zenstore.entity.DocumentKeyword;
import com.zenstore.repository.DocumentKeywordRepository;
import com.zenstore.storage.CloudinaryStorageService;
import com.zenstore.storage.CloudinaryStorageService.OpenedAsset;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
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

/**
 * Sends a stored document to the Python service and saves the category and keywords it returns.
 * Runs on the "aiExecutor" pool, never on a request thread.
 *
 * Every write is guarded by the asset's public id: if the file was replaced while we were working,
 * the result describes stale content and is discarded (the replace already queued a fresh run).
 */
@Service
public class DocumentProcessingService {

    private static final Logger log = LoggerFactory.getLogger(DocumentProcessingService.class);
    private static final int MAX_KEYWORDS = 20;

    private final DocumentRepository documentRepository;
    private final DocumentKeywordRepository keywordRepository;
    private final CloudinaryStorageService storage;
    private final AiServiceClient aiClient;
    private final TransactionTemplate tx;

    public DocumentProcessingService(DocumentRepository documentRepository,
                                     DocumentKeywordRepository keywordRepository,
                                     CloudinaryStorageService storage,
                                     AiServiceClient aiClient,
                                     TransactionTemplate tx) {
        this.documentRepository = documentRepository;
        this.keywordRepository = keywordRepository;
        this.storage = storage;
        this.aiClient = aiClient;
        this.tx = tx;
    }

    public boolean isEnabled() {
        return aiClient.isEnabled();
    }

    /** Must be called from another bean so the @Async proxy applies. */
    @Async("aiExecutor")
    public void processAsync(UUID documentId) {
        Document doc = documentRepository.findById(documentId).orElse(null);
        if (doc == null || doc.getStatus() != DocumentStatus.PROCESSING) {
            return; // deleted or already handled
        }
        String publicId = doc.getCloudinaryPublicId();
        try {
            byte[] content = download(doc);
            AnalysisResult result = aiClient.analyze(doc.getName(), doc.getMimeType(), content);
            applyResult(documentId, publicId, result);
        } catch (Exception e) {
            log.warn("AI processing failed for document {}", documentId, e);
            markFailed(documentId, publicId);
        }
    }

    /** Marks a PROCESSING document as FAILED, unless its file has changed since. */
    public void markFailed(UUID documentId, String expectedPublicId) {
        tx.executeWithoutResult(status -> documentRepository.findById(documentId).ifPresent(doc -> {
            if (doc.getStatus() == DocumentStatus.PROCESSING
                    && doc.getCloudinaryPublicId().equals(expectedPublicId)) {
                doc.setStatus(DocumentStatus.FAILED);
                documentRepository.save(doc);
            }
        }));
    }

    private byte[] download(Document doc) throws IOException {
        OpenedAsset asset = storage.open(doc.getCloudinaryPublicId(), doc.getResourceType());
        try (InputStream in = asset.stream()) {
            return in.readAllBytes();
        }
    }

    private void applyResult(UUID documentId, String processedPublicId, AnalysisResult result) {
        tx.executeWithoutResult(status -> {
            Document doc = documentRepository.findById(documentId).orElse(null);
            if (doc == null || !doc.getCloudinaryPublicId().equals(processedPublicId)) {
                return; // deleted, or file replaced while we were processing
            }
            doc.setCategory(cleanCategory(result.category()));
            doc.setStatus(DocumentStatus.READY);
            documentRepository.save(doc);

            keywordRepository.deleteByDocumentId(documentId);
            keywordRepository.saveAll(cleanKeywords(documentId, result));
        });
    }

    private static String cleanCategory(String raw) {
        if (raw == null) {
            return null;
        }
        String category = raw.trim();
        if (category.isEmpty()) {
            return null;
        }
        return category.length() > 100 ? category.substring(0, 100) : category;
    }

    private static List<DocumentKeyword> cleanKeywords(UUID documentId, AnalysisResult result) {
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
            if (text.isEmpty() || text.length() > 100 || !seen.add(text.toLowerCase(Locale.ROOT))) {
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
