package com.zenstore.repository;

import com.zenstore.entity.Document;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface DocumentRepository extends JpaRepository<Document, UUID> {

    Page<Document> findByOwnerId(UUID ownerId, Pageable pageable);

    Page<Document> findByOwnerIdAndNameContainingIgnoreCase(UUID ownerId, String name, Pageable pageable);
}
