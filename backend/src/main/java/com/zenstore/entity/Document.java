package com.zenstore.entity;

import com.zenstore.enums.DocumentStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "documents", indexes = @Index(name = "idx_documents_owner", columnList = "owner_id"))
@Getter
@Setter
@NoArgsConstructor
public class Document {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // Plain column rather than a relationship; add a foreign key in the Flyway migration (Phase 5).
    @Column(name = "owner_id", nullable = false, updatable = false)
    private UUID ownerId;

    /** The owner's folder holding this document, or null for the top level. */
    @Column(name = "folder_id")
    private UUID folderId;

    /** Display name shown to users. Independent of the stored asset. */
    @Column(nullable = false, length = 255)
    private String name;

    @Column(name = "mime_type", nullable = false, length = 100)
    private String mimeType;

    @Column(name = "size_bytes", nullable = false)
    private long sizeBytes;

    @Column(name = "cloudinary_public_id", nullable = false, length = 512)
    private String cloudinaryPublicId;

    /** "image" or "raw", as reported by Cloudinary. Needed to fetch and delete the asset. */
    @Column(name = "resource_type", nullable = false, length = 20)
    private String resourceType;

    @Column(length = 100)
    private String category;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private DocumentStatus status = DocumentStatus.READY;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    void touch() {
        this.updatedAt = Instant.now();
    }
}
