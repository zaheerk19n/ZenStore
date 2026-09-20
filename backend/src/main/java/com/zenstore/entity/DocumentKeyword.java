package com.zenstore.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "document_keywords", indexes = @Index(name = "idx_doc_keywords_doc", columnList = "document_id"))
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

    @Column(nullable = false)
    private double score;
}
