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

    Page<Document> findByOwnerId(UUID ownerId, Pageable pageable);

    Page<Document> findByOwnerIdAndNameContainingIgnoreCase(UUID ownerId, String name, Pageable pageable);

    List<Document> findByStatus(DocumentStatus status);

    @Modifying
    @Transactional
    @Query("update Document d set d.status = :to where d.status = :from")
    int updateStatus(@Param("from") DocumentStatus from, @Param("to") DocumentStatus to);
}
