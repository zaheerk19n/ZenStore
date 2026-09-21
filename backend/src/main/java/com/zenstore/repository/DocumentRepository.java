package com.zenstore.repository;

import com.zenstore.entity.Document;
import com.zenstore.enums.DocumentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

public interface DocumentRepository extends JpaRepository<Document, UUID> {

    Page<Document> findByOwnerId(
            UUID ownerId,
            Pageable pageable
    );

    Page<Document> findByOwnerIdAndNameContainingIgnoreCase(
            UUID ownerId,
            String name,
            Pageable pageable
    );

    List<Document> findByStatus(
            DocumentStatus status
    );

    /**
     * Updates the AI analysis only if the document still points
     * to the same Cloudinary asset that was analyzed.
     */
    @Modifying
    @Transactional
    @Query("""
            update Document d
            set d.status = :status,
                d.category = :category
            where d.id = :id
              and d.cloudinaryPublicId = :publicId
            """)
    int updateAnalysis(
            @Param("id") UUID id,
            @Param("publicId") String publicId,
            @Param("status") DocumentStatus status,
            @Param("category") String category
    );

    /**
     * Updates status only if the document still points
     * to the analyzed Cloudinary asset.
     */
    @Modifying
    @Transactional
    @Query("""
            update Document d
            set d.status = :status
            where d.id = :id
              and d.cloudinaryPublicId = :publicId
            """)
    int updateStatus(
            @Param("id") UUID id,
            @Param("publicId") String publicId,
            @Param("status") DocumentStatus status
    );

    /**
     * Atomically moves a document into PROCESSING only if
     * it is not already PROCESSING.
     *
     * This prevents duplicate AI jobs from processing
     * the same document concurrently.
     */
    @Modifying
    @Transactional
    @Query("""
            update Document d
            set d.status = :processing
            where d.id = :id
              and d.status <> :processing
            """)
    int markProcessing(
            @Param("id") UUID id,
            @Param("processing") DocumentStatus processing
    );

    /**
     * Releases documents that were left in PROCESSING
     * after an application restart while AI processing
     * is disabled.
     */
    @Modifying
    @Transactional
    @Query("""
            update Document d
            set d.status = :ready
            where d.status = :processing
            """)
    int releaseProcessingDocuments(
            @Param("processing") DocumentStatus processing,
            @Param("ready") DocumentStatus ready
    );
}