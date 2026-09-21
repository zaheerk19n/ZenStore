package com.zenstore.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(
        name = "document_keywords",
        indexes = {
                @Index(name = "idx_doc_keywords_doc", columnList = "document_id"),
                @Index(name = "idx_keyword_text", columnList = "keyword")
        }
)
@Getter
@Setter
@NoArgsConstructor
public class DocumentKeyword {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "document_id", nullable = false, updatable = false)
    private UUID documentId;

    @Column(nullable = false, length = 100)
    private String keyword;

    /**
     * Higher means more relevant.
     */
    @Column(nullable = false)
    private double score;

    public DocumentKeyword(UUID documentId, String keyword, double score) {
        this.documentId = documentId;
        this.keyword = keyword;
        this.score = score;
    }
}