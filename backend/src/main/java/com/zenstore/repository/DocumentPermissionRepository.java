package com.zenstore.repository;

import com.zenstore.entity.DocumentPermission;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DocumentPermissionRepository extends JpaRepository<DocumentPermission, UUID> {

    Optional<DocumentPermission> findByDocumentIdAndUserId(UUID documentId, UUID userId);

    List<DocumentPermission> findByDocumentIdOrderByCreatedAtAsc(UUID documentId);

    Page<DocumentPermission> findByUserId(UUID userId, Pageable pageable);

    List<DocumentPermission> findByUserIdAndDocumentIdIn(UUID userId, Collection<UUID> documentIds);


    @Modifying
    @Transactional
    @Query("delete from DocumentPermission p where p.documentId = :documentId")
    void deleteByDocumentId(@Param("documentId") UUID documentId);

    /** Returns the number of rows removed (0 or 1). */
    @Modifying
    @Transactional
    @Query("delete from DocumentPermission p where p.documentId = :documentId and p.userId = :userId")
    int deleteByDocumentIdAndUserId(@Param("documentId") UUID documentId, @Param("userId") UUID userId);

    @Modifying
    @Transactional
    @Query("delete from DocumentPermission p where p.userId = :userId")
    void deleteByUserId(@Param("userId") UUID userId);
}
