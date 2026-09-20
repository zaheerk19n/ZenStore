package com.zenstore.repository;

import com.zenstore.entity.DocumentKeyword;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface DocumentKeywordRepository extends JpaRepository<DocumentKeyword, UUID> {

    List<DocumentKeyword> findByDocumentIdOrderByScoreDesc(UUID documentId);

    List<DocumentKeyword> findByDocumentIdInOrderByScoreDesc(Collection<UUID> documentIds);

    @Modifying
    @Transactional
    @Query("delete from DocumentKeyword k where k.documentId = :documentId")
    void deleteByDocumentId(@Param("documentId") UUID documentId);
}
