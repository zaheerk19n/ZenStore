package com.zenstore.entity;

import com.zenstore.enums.DocumentRole;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "document_permissions",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_doc_perm_doc_user",
                columnNames = {"document_id", "user_id"}
        ),
        indexes = @Index(
                name = "idx_doc_perm_user",
                columnList = "user_id"
        )
)
@Getter
@Setter
@NoArgsConstructor
public class DocumentPermission {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "document_id", nullable = false, updatable = false)
    private UUID documentId;

    /**
     * The user the document is shared with.
     */
    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private DocumentRole role;

    @Column(name = "granted_by", nullable = false, updatable = false)
    private UUID grantedBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();
}