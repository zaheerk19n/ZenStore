package com.zenstore.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

/** An earlier file of a document, kept when the file is replaced. The current file lives on Document. */
@Entity
@Table(name = "document_versions",
        uniqueConstraints = @UniqueConstraint(name = "uq_version_doc_no", columnNames = {"document_id", "version_no"}))
@Getter
@Setter
@NoArgsConstructor
public class DocumentVersion {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "document_id", nullable = false, updatable = false)
    private UUID documentId;

    @Column(name = "version_no", nullable = false, updatable = false)
    private int versionNo;

    @Column(name = "cloudinary_public_id", nullable = false, length = 512)
    private String cloudinaryPublicId;

    @Column(name = "resource_type", nullable = false, length = 20)
    private String resourceType;

    @Column(name = "size_bytes", nullable = false)
    private long sizeBytes;

    /** The user whose action moved this file out of the document (a replace or a restore). */
    @Column(name = "archived_by", nullable = false, updatable = false)
    private UUID archivedBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public DocumentVersion(UUID documentId, int versionNo, String cloudinaryPublicId,
                           String resourceType, long sizeBytes, UUID archivedBy) {
        this.documentId = documentId;
        this.versionNo = versionNo;
        this.cloudinaryPublicId = cloudinaryPublicId;
        this.resourceType = resourceType;
        this.sizeBytes = sizeBytes;
        this.archivedBy = archivedBy;
    }
}
