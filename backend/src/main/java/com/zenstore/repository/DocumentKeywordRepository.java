package com.zenstore.repository;

import com.zenstore.entity.DocumentKeyword;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public interface DocumentKeywordRepository extends JpaRepository<DocumentKeyword, UUID> {

    List<DocumentKeyword> findByDocumentIdOrderByScoreDesc(UUID documentId);

    List<DocumentKeyword> findByDocumentIdInOrderByScoreDesc(Collection<UUID> documentIds);

    @Modifying
    @Transactional
    @Query("delete from DocumentKeyword k where k.documentId = :documentId")
    void deleteByDocumentId(@Param("documentId") UUID documentId);

    /**
     * Returns keywords grouped by document, with the most relevant
     * keywords first. Uses one database query for all documents.
     */
    default Map<UUID, List<String>> keywordsByDocument(Collection<UUID> documentIds) {
        Map<UUID, List<String>> result = new HashMap<>();

        if (documentIds.isEmpty()) {
            return result;
        }

        for (DocumentKeyword keyword : findByDocumentIdInOrderByScoreDesc(documentIds)) {
            result.computeIfAbsent(
                    keyword.getDocumentId(),
                    id -> new ArrayList<>()
            ).add(keyword.getKeyword());
        }

        return result;
    }
}