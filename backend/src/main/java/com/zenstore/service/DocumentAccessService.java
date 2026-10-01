package com.zenstore.service;

import com.zenstore.common.ApiException;
import com.zenstore.dto.DocumentAccess;
import com.zenstore.entity.Document;
import com.zenstore.entity.DocumentPermission;
import com.zenstore.enums.DocumentAction;
import com.zenstore.enums.DocumentRole;
import com.zenstore.repository.DocumentPermissionRepository;
import com.zenstore.repository.DocumentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.UUID;

/**
 * Central authorization check for documents.
 *
 * Every endpoint that accesses a document should use requireAccess()
 * so that document-level permission rules are applied consistently.
 *
 * Outcomes:
 * - Document does not exist or user has no access -> 404
 * - User has access but insufficient permission -> 403
 */
@Service
public class DocumentAccessService {

    private final DocumentRepository documentRepository;
    private final DocumentPermissionRepository permissionRepository;

    public DocumentAccessService(DocumentRepository documentRepository,
            DocumentPermissionRepository permissionRepository) {
        this.documentRepository = documentRepository;
        this.permissionRepository = permissionRepository;
    }

    public DocumentAccess requireAccess(
            UUID documentId,
            UUID userId,
            DocumentAction action) {
        Document document = documentRepository.findById(documentId)
                .orElseThrow(DocumentAccessService::notFound);

        // Trashed documents are not accessible through normal document APIs.
        if (document.isDeleted()) {
            throw notFound();
        }

        DocumentRole role;

        if (document.getOwnerId().equals(userId)) {
            role = DocumentRole.OWNER;
        } else {
            role = permissionRepository
                    .findByDocumentIdAndUserId(documentId, userId)
                    .map(DocumentPermission::getRole)
                    .orElseThrow(DocumentAccessService::notFound);
        }

        if (!role.allows(action)) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "You do not have permission to do this");
        }

        return new DocumentAccess(document, role);
    }

    private static ApiException notFound() {
        return new ApiException(
                HttpStatus.NOT_FOUND,
                "Document not found");
    }
}