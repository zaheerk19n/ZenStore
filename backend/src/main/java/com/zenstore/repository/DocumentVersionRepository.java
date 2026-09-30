package com.zenstore.repository;

import com.zenstore.entity.DocumentVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DocumentVersionRepository extends JpaRepository<DocumentVersion, UUID> {

    List<DocumentVersion> findByDocumentIdOrderByVersionNoDesc(UUID documentId);

    Optional<DocumentVersion> findByIdAndDocumentId(UUID id, UUID documentId);

    @Query("select coalesce(max(v.versionNo), 0) from DocumentVersion v where v.documentId = :documentId")
    int maxVersionNo(@Param("documentId") UUID documentId);

    @Query("select coalesce(sum(v.sizeBytes), 0) from DocumentVersion v where v.archivedBy = :ownerId")
    long sumSizeBytesByOwnerId(@Param("ownerId") UUID ownerId);

    @Query("select coalesce(sum(v.sizeBytes), 0) from DocumentVersion v")
    long sumTotalSizeBytes();

    @Transactional
    @Modifying
    @Query("delete from DocumentVersion v where v.documentId = :documentId")
    void deleteByDocumentId(@Param("documentId") UUID documentId);
}
