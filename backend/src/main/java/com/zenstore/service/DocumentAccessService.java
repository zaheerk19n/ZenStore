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
 * THE authorization check for documents. Every endpoint that touches a document must load it
 * through requireAccess(), so a permission rule can never be forgotten on one route.
 *
 * Outcomes:
 *  - no access at all, or no such document -> 404 (indistinguishable, so IDs cannot be probed)
 *  - some access, but not enough for the action -> 403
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

    public DocumentAccess requireAccess(UUID documentId, UUID userId, DocumentAction action) {
        Document doc = documentRepository.findById(documentId).orElseThrow(DocumentAccessService::notFound);

        DocumentRole role = doc.getOwnerId().equals(userId)
                ? DocumentRole.OWNER
                : permissionRepository.findByDocumentIdAndUserId(documentId, userId)
                .map(DocumentPermission::getRole)
                .orElseThrow(DocumentAccessService::notFound);

        if (!role.allows(action)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not have permission to do this");
        }
        return new DocumentAccess(doc, role);
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "Document not found");
    }
}
