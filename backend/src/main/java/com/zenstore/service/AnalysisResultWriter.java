package com.zenstore.service;

import com.zenstore.dto.AnalysisResult;
import com.zenstore.entity.DocumentKeyword;
import com.zenstore.enums.DocumentStatus;
import com.zenstore.repository.DocumentKeywordRepository;
import com.zenstore.repository.DocumentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class AnalysisResultWriter {

    private static final int MAX_KEYWORDS = 15;
    private static final int MAX_KEYWORD_LENGTH = 100;
    private static final int MAX_CATEGORY_LENGTH = 100;

    private final DocumentRepository documents;
    private final DocumentKeywordRepository keywords;

    public AnalysisResultWriter(
            DocumentRepository documents,
            DocumentKeywordRepository keywords
    ) {
        this.documents = documents;
        this.keywords = keywords;
    }

    /**
     * Persists the AI analysis only if the document still points
     * to the same Cloudinary asset that was analyzed.
     */
    @Transactional
    public void applyResult(
            UUID documentId,
            String analyzedPublicId,
            AnalysisResult result
    ) {
        if (result == null) {
            throw new IllegalArgumentException(
                    "AI analysis result cannot be null"
            );
        }

        String category = clean(
                result.category(),
                MAX_CATEGORY_LENGTH
        );

        if (category == null) {
            category = "Uncategorized";
        }

        int updated = documents.updateAnalysis(
                documentId,
                analyzedPublicId,
                DocumentStatus.READY,
                category
        );

        if (updated == 0) {
            // Document was deleted or its file was replaced
            // while AI processing was running.
            return;
        }

        keywords.deleteByDocumentId(documentId);

        List<DocumentKeyword> keywordEntities =
                toKeywords(
                        documentId,
                        result.keywords()
                );

        if (!keywordEntities.isEmpty()) {
            keywords.saveAll(keywordEntities);
        }
    }

    /**
     * Marks the analyzed version as failed.
     * The public-id guard prevents an old AI job from
     * marking a newly uploaded file as FAILED.
     */
    @Transactional
    public void markFailed(
            UUID documentId,
            String analyzedPublicId
    ) {
        documents.updateStatus(
                documentId,
                analyzedPublicId,
                DocumentStatus.FAILED
        );
    }

    /**
     * Atomically changes the document to PROCESSING.
     * Returns false if it was already PROCESSING or does not exist.
     */
    @Transactional
    public boolean markProcessing(UUID documentId) {
        return documents.markProcessing(
                documentId,
                DocumentStatus.PROCESSING
        ) > 0;
    }

    private static List<DocumentKeyword> toKeywords(
            UUID documentId,
            List<AnalysisResult.Keyword> raw
    ) {
        if (raw == null || raw.isEmpty()) {
            return List.of();
        }

        Set<String> seen = new HashSet<>();

        List<DocumentKeyword> result =
                new ArrayList<>(Math.min(
                        raw.size(),
                        MAX_KEYWORDS
                ));

        for (AnalysisResult.Keyword keyword : raw) {

            if (keyword == null) {
                continue;
            }

            String text = clean(
                    keyword.keyword(),
                    MAX_KEYWORD_LENGTH
            );

            if (text == null) {
                continue;
            }

            String normalized =
                    text.toLowerCase(Locale.ROOT);

            if (!seen.add(normalized)) {
                continue;
            }

            result.add(
                    new DocumentKeyword(
                            documentId,
                            text,
                            keyword.score()
                    )
            );

            if (result.size() >= MAX_KEYWORDS) {
                break;
            }
        }

        return result;
    }

    private static String clean(
            String value,
            int maxLength
    ) {
        if (value == null) {
            return null;
        }

        String cleaned = value
                .replaceAll("\\p{Cntrl}", " ")
                .trim();

        if (cleaned.isEmpty()) {
            return null;
        }

        return cleaned.length() > maxLength
                ? cleaned.substring(0, maxLength)
                : cleaned;
    }
}