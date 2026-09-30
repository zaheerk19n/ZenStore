package com.zenstore.service;

import com.zenstore.common.ApiException;
import com.zenstore.common.PageResponse;
import com.zenstore.dto.DocumentResponse;
import com.zenstore.dto.ShareResponse;
import com.zenstore.dto.SharedDocumentResponse;
import com.zenstore.entity.Document;
import com.zenstore.entity.DocumentPermission;
import com.zenstore.entity.User;
import com.zenstore.enums.DocumentAction;
import com.zenstore.enums.DocumentRole;
import com.zenstore.enums.NotificationType;
import com.zenstore.mapper.DocumentMapper;
import com.zenstore.repository.DocumentPermissionRepository;
import com.zenstore.repository.DocumentRepository;
import com.zenstore.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class ShareService {

    private final DocumentAccessService access;
    private final DocumentPermissionRepository permissions;
    private final DocumentRepository documents;
    private final UserRepository users;
    private final DocumentMapper mapper;
    private final NotificationService notificationService;

    public ShareService(
            DocumentAccessService access,
            DocumentPermissionRepository permissions,
            DocumentRepository documents,
            UserRepository users,
            DocumentMapper mapper,
            NotificationService notificationService
    ) {
        this.access = access;
        this.permissions = permissions;
        this.documents = documents;
        this.users = users;
        this.mapper = mapper;
        this.notificationService = notificationService;
    }

    /** Who a document is shared with. Owner only. */
    public List<ShareResponse> list(
            UUID callerId,
            UUID documentId
    ) {
        access.requireAccess(
                documentId,
                callerId,
                DocumentAction.MANAGE
        );

        List<DocumentPermission> perms =
                permissions.findByDocumentIdOrderByCreatedAtAsc(
                        documentId
                );

        Map<UUID, User> usersById =
                usersById(
                        perms.stream()
                                .map(DocumentPermission::getUserId)
                                .toList()
                );

        return perms.stream()
                .filter(p -> usersById.containsKey(p.getUserId()))
                .map(p -> ShareResponse.of(
                        p,
                        usersById.get(p.getUserId())
                ))
                .toList();
    }

    /**
     * Shares with a user by email, or changes their role if already shared.
     * Owner only.
     *
     * A notification is created only for a new share.
     */
    public ShareResponse share(
            UUID callerId,
            UUID documentId,
            String email,
            DocumentRole role
    ) {
        requireShareableRole(role);

        Document doc =
                access.requireAccess(
                        documentId,
                        callerId,
                        DocumentAction.MANAGE
                ).document();

        User target =
                users.findByEmail(
                        email.trim().toLowerCase()
                ).orElseThrow(() ->
                        new ApiException(
                                HttpStatus.NOT_FOUND,
                                "No ZenStore user with that email"
                        )
                );

        if (target.getId().equals(doc.getOwnerId())) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "You already own this document"
            );
        }

        var existingPermission =
                permissions.findByDocumentIdAndUserId(
                        documentId,
                        target.getId()
                );

        boolean isNewShare = existingPermission.isEmpty();

        DocumentPermission permission =
                existingPermission.orElseGet(() -> {
                    DocumentPermission p =
                            new DocumentPermission();

                    p.setDocumentId(documentId);
                    p.setUserId(target.getId());
                    p.setGrantedBy(callerId);

                    return p;
                });

        permission.setRole(role);

        DocumentPermission savedPermission =
                permissions.save(permission);

        if (isNewShare) {
            notificationService.create(
                    target.getId(),
                    callerId,
                    NotificationType.DOCUMENT_SHARED,
                    "Document Shared",
                    doc.getName() + " was shared with you.",
                    doc.getId()
            );
        }

        return ShareResponse.of(
                savedPermission,
                target
        );
    }

    public ShareResponse updateRole(
            UUID callerId,
            UUID documentId,
            UUID targetUserId,
            DocumentRole role
    ) {
        requireShareableRole(role);

        access.requireAccess(
                documentId,
                callerId,
                DocumentAction.MANAGE
        );

        DocumentPermission permission =
                permissions.findByDocumentIdAndUserId(
                        documentId,
                        targetUserId
                ).orElseThrow(
                        ShareService::shareNotFound
                );

        User target =
                users.findById(targetUserId)
                        .orElseThrow(
                                ShareService::shareNotFound
                        );

        permission.setRole(role);

        return ShareResponse.of(
                permissions.save(permission),
                target
        );
    }

    /**
     * The owner can remove anyone.
     * Any other user can only remove themselves ("leave").
     */
    public void revoke(
            UUID callerId,
            UUID documentId,
            UUID targetUserId
    ) {
        if (!callerId.equals(targetUserId)) {
            access.requireAccess(
                    documentId,
                    callerId,
                    DocumentAction.MANAGE
            );
        }

        if (permissions.deleteByDocumentIdAndUserId(
                documentId,
                targetUserId
        ) == 0) {
            throw shareNotFound();
        }
    }

    /**
     * Documents other people shared with the caller,
     * most recently shared first.
     */
    public PageResponse<SharedDocumentResponse> sharedWithMe(
            UUID userId,
            int page,
            int size
    ) {
        Pageable pageable = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), 100),
                Sort.by(
                        Sort.Direction.DESC,
                        "createdAt"
                )
        );

        Page<DocumentPermission> perms =
                permissions.findByUserId(
                        userId,
                        pageable
                );

        Map<UUID, Document> docsById =
                documents.findAllById(
                        perms.getContent()
                                .stream()
                                .map(DocumentPermission::getDocumentId)
                                .toList()
                )
                .stream()
                .collect(Collectors.toMap(
                        Document::getId,
                        Function.identity()
                ));

        List<Document> ordered = new ArrayList<>();

        Map<UUID, DocumentPermission> permByDoc =
                new HashMap<>();

        for (DocumentPermission p : perms.getContent()) {
            Document d =
                    docsById.get(p.getDocumentId());

            if (d != null) {
                ordered.add(d);
                permByDoc.put(d.getId(), p);
            }
        }

        List<DocumentResponse> responses =
                mapper.toResponses(
                        ordered,
                        d -> permByDoc
                                .get(d.getId())
                                .getRole()
                );

        Map<UUID, User> owners =
                usersById(
                        ordered.stream()
                                .map(Document::getOwnerId)
                                .distinct()
                                .toList()
                );

        List<SharedDocumentResponse> items =
                new ArrayList<>();

        for (int i = 0; i < ordered.size(); i++) {
            Document d = ordered.get(i);

            User owner =
                    owners.get(d.getOwnerId());

            items.add(
                    new SharedDocumentResponse(
                            responses.get(i),
                            owner != null
                                    ? owner.getName()
                                    : null,
                            owner != null
                                    ? owner.getEmail()
                                    : null,
                            permByDoc
                                    .get(d.getId())
                                    .getCreatedAt()
                    )
            );
        }

        return PageResponse.of(
                perms,
                items
        );
    }

    // ---------- helpers ----------

    private Map<UUID, User> usersById(
            List<UUID> ids
    ) {
        return users.findAllById(ids)
                .stream()
                .collect(Collectors.toMap(
                        User::getId,
                        Function.identity()
                ));
    }

    private static void requireShareableRole(
            DocumentRole role
    ) {
        if (role == DocumentRole.OWNER) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Role must be VIEWER or EDITOR"
            );
        }
    }

    private static ApiException shareNotFound() {
        return new ApiException(
                HttpStatus.NOT_FOUND,
                "Share not found"
        );
    }
}