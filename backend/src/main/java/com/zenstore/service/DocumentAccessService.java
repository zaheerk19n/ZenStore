package com.zenstore.service;

import com.zenstore.common.ApiException;
import com.zenstore.enums.DocumentAction;
import com.zenstore.entity.Document;
import com.zenstore.repository.DocumentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.UUID;

/**
 * THE authorization check for documents. Every endpoint that touches a document must load it
 * through requireAccess(), so a permission rule can never be forgotten on one route.
 * Phase 3 adds the document_permissions lookup in exactly one place below.
 */
@Service
public class DocumentAccessService {

    private final DocumentRepository documentRepository;

    public DocumentAccessService(DocumentRepository documentRepository) {
        this.documentRepository = documentRepository;
    }

    public Document requireAccess(UUID documentId, UUID userId, DocumentAction action) {
        Document doc = documentRepository.findById(documentId).orElseThrow(DocumentAccessService::notFound);

        if (doc.getOwnerId().equals(userId)) {
            return doc; // owners can do everything
        }

        // Phase 3: look up a row in document_permissions for (documentId, userId) and compare its
        // role (VIEWER/EDITOR) against `action`. Return 403 if the user has some access but not enough.

        // No access: respond exactly as if the document did not exist, so IDs cannot be probed.
        throw notFound();
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "Document not found");
    }
}
