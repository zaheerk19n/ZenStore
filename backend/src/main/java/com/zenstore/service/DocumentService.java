package com.zenstore.service;

import com.zenstore.document.FileTypePolicy;
import com.zenstore.dto.CategoryCount;
import com.zenstore.dto.DocumentResponse;
import com.zenstore.dto.DownloadResult;
import com.zenstore.dto.RenameRequest;
import com.zenstore.dto.VersionResponse;
import com.zenstore.entity.Document;
import com.zenstore.entity.DocumentVersion;
import com.zenstore.enums.DocumentAction;
import com.zenstore.enums.DocumentRole;
import com.zenstore.enums.DocumentStatus;
import com.zenstore.enums.SearchScope;
import com.zenstore.mapper.DocumentMapper;
import com.zenstore.repository.*;
import com.zenstore.storage.CloudinaryStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.task.TaskRejectedException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final DocumentPermissionRepository permissionRepository;
    private final DocumentKeywordRepository keywordRepository;
    private final DocumentVersionRepository versionRepository;
    private final FolderRepository folderRepository;

    private final DocumentAccessService accessService;
    private final DocumentMapper mapper;
    private final DocumentProcessingService processing;
    private final CloudinaryStorageService cloudinary;
    private final FileTypePolicy fileTypePolicy;
    private final TransactionTemplate transactionTemplate;

    @Value("${app.ai.enabled:false}")
    private boolean aiEnabled;

    // -------------------------------------------------------------------------
    // UPLOAD
    // -------------------------------------------------------------------------

    public static final long USER_QUOTA_BYTES = 1_073_741_824L; // 1 GB

    public void checkUserQuota(UUID userId, long incomingSizeBytes) {
        long currentDocBytes = documentRepository.sumSizeBytesByOwnerId(userId);
        long currentVersionBytes = versionRepository.sumSizeBytesByOwnerId(userId);
        long totalUsed = currentDocBytes + currentVersionBytes;
        if (totalUsed + incomingSizeBytes > USER_QUOTA_BYTES) {
            double usedMb = totalUsed / (1024.0 * 1024.0);
            double incomingMb = incomingSizeBytes / (1024.0 * 1024.0);
            throw new com.zenstore.common.ApiException(
                    org.springframework.http.HttpStatus.BAD_REQUEST,
                    String.format("1 GB user storage quota exceeded. Current usage: %.2f MB, incoming file: %.2f MB.",
                            usedMb, incomingMb));
        }
    }

    public DocumentResponse upload(UUID userId, MultipartFile file, UUID folderId) {

        requireFile(file);

        String fileName = sanitizeName(file.getOriginalFilename());

        if (folderId != null) {
            requireOwnedFolder(folderId, userId);
        }

        byte[] content = readBytes(file);
        checkUserQuota(userId, content.length);

        FileTypePolicy.FileType fileType = fileTypePolicy.resolve(fileName);

        String resourceType = resourceType(fileType);

        String publicId = buildPublicId(userId, fileType);

        CloudinaryStorageService.StoredAsset uploaded = cloudinary.upload(content, publicId, resourceType);

        try {

            Document saved = transactionTemplate.execute(status -> {

                Document document = new Document();

                document.setOwnerId(userId);
                document.setFolderId(folderId);
                document.setName(fileName);
                document.setMimeType(fileType.mimeType());
                document.setSizeBytes(content.length);

                document.setCloudinaryPublicId(uploaded.publicId());

                document.setResourceType(uploaded.resourceType());

                document.setStatus(initialStatus());

                return documentRepository.save(document);
            });

            if (saved == null) {
                throw new IllegalStateException("Failed to create document");
            }

            triggerProcessing(saved);

            return mapper.toResponse(saved, DocumentRole.OWNER);

        } catch (RuntimeException ex) {

            cloudinary.deleteQuietly(uploaded.publicId(), uploaded.resourceType());

            throw ex;
        }
    }

    // -------------------------------------------------------------------------
    // LIST / SEARCH
    // -------------------------------------------------------------------------

    public Page<DocumentResponse> search(
            UUID userId,
            SearchScope scope,
            String q,
            String category,
            boolean root,
            UUID folderId,
            int page,
            int size) {

        if (page < 0) {
            throw new IllegalArgumentException("Page must be >= 0");
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException("Size must be between 1 and 100");
        }

        if (root && folderId != null) {
            throw new IllegalArgumentException(
                    "folderId cannot be specified when root=true");
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.DESC, "createdAt"));

        String search = q == null ? null : q.trim();
        String normalizedCategory = category == null ? null : category.trim().toLowerCase();

        boolean includeOwned = switch (scope) {
            case OWNED, ALL -> true;
            case SHARED -> false;
        };

        boolean includeShared = switch (scope) {
            case SHARED, ALL -> true;
            case OWNED -> false;
        };

        int folderMode;

        if (root) {
            folderMode = 1;
        } else if (folderId != null) {
            folderMode = 2;
        } else {
            folderMode = 0;
        }

        boolean filterCategory = normalizedCategory != null
                && !normalizedCategory.isBlank();

        boolean filterText = search != null
                && !search.isBlank();

        String pattern = filterText
                ? "%" + escapeLike(search.toLowerCase()) + "%"
                : "%";

        Page<Document> documents = documentRepository.search(
                userId,
                includeOwned,
                includeShared,
                folderMode,
                folderId,
                filterCategory,
                normalizedCategory,
                filterText,
                pattern,
                pageable);

        return documents.map(document -> mapper.toResponse(
                document,
                document.getOwnerId().equals(userId)
                        ? DocumentRole.OWNER
                        : DocumentRole.VIEWER));
    }

    public List<CategoryCount> categories(UUID userId) {
        return documentRepository.categoryCounts(userId);
    }

    public Page<DocumentResponse> recent(
            UUID userId,
            int page,
            int size) {

        if (page < 0) {
            throw new IllegalArgumentException("Page must be >= 0");
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException("Size must be between 1 and 100");
        }

        Pageable pageable = PageRequest.of(page, size);

        Page<Document> documents = documentRepository.findByOwnerIdAndDeletedFalse(
                userId,
                pageable);

        return documents.map(document -> mapper.toResponse(
                document,
                DocumentRole.OWNER));
    }
    // -------------------------------------------------------------------------
    // GET
    // -------------------------------------------------------------------------

    public DocumentResponse get(UUID documentId, UUID userId) {

        var access = accessService.requireAccess(documentId, userId, DocumentAction.VIEW);

        return mapper.toResponse(access.document(), access.role());
    }

    // -------------------------------------------------------------------------
    // RENAME
    // -------------------------------------------------------------------------

    public DocumentResponse rename(UUID documentId, UUID userId, RenameRequest request) {

        var access = accessService.requireAccess(documentId, userId, DocumentAction.EDIT);

        Document document = access.document();

        document.setName(sanitizeName(request.name()));

        Document saved = documentRepository.save(document);

        return mapper.toResponse(saved, access.role());
    }

    // -------------------------------------------------------------------------
    // MOVE
    // -------------------------------------------------------------------------

    public DocumentResponse move(UUID documentId, UUID userId, UUID folderId) {

        var access = accessService.requireAccess(documentId, userId, DocumentAction.MANAGE);

        if (folderId != null) {
            requireOwnedFolder(folderId, userId);
        }

        Document document = access.document();

        document.setFolderId(folderId);

        Document saved = documentRepository.save(document);

        return mapper.toResponse(saved, access.role());
    }

    // -------------------------------------------------------------------------
    // REPLACE CONTENT
    // -------------------------------------------------------------------------

    public DocumentResponse replaceContent(UUID documentId, UUID userId, MultipartFile file) {

        requireFile(file);

        var access = accessService.requireAccess(documentId, userId, DocumentAction.EDIT);

        Document document = access.document();

        String fileName = sanitizeName(file.getOriginalFilename());

        byte[] content = readBytes(file);
        checkUserQuota(document.getOwnerId(), content.length);

        FileTypePolicy.FileType fileType = fileTypePolicy.resolve(fileName);

        if (!document.getMimeType().equalsIgnoreCase(fileType.mimeType())) {

            throw new IllegalArgumentException("Replacement file must have the same MIME type");
        }

        String oldPublicId = document.getCloudinaryPublicId();

        String oldResourceType = document.getResourceType();

        long oldSize = document.getSizeBytes();

        String newPublicId = buildPublicId(document.getOwnerId(), fileType);

        CloudinaryStorageService.StoredAsset uploaded = cloudinary.upload(content, newPublicId, resourceType(fileType));

        try {

            Document saved = transactionTemplate.execute(status -> {

                /*
                 * First archive the current document.
                 */
                DocumentVersion version = new DocumentVersion();

                version.setDocumentId(document.getId());

                version.setCloudinaryPublicId(oldPublicId);

                version.setResourceType(oldResourceType);

                version.setSizeBytes(oldSize);

                /*
                 * Version number should ideally come
                 * from a dedicated version service.
                 */
                Integer latestVersion = versionRepository.maxVersionNo(documentId);

                version.setVersionNo(latestVersion == null ? 1 : latestVersion + 1);

                versionRepository.save(version);

                /*
                 * Update current document.
                 */
                document.setName(fileName);

                document.setMimeType(fileType.mimeType());

                document.setSizeBytes(content.length);

                document.setCloudinaryPublicId(uploaded.publicId());

                document.setResourceType(uploaded.resourceType());

                document.setCategory(null);

                document.setStatus(initialStatus());

                keywordRepository.deleteByDocumentId(documentId);

                return documentRepository.save(document);
            });

            if (saved == null) {
                throw new IllegalStateException("Failed to replace document");
            }

            /*
             * IMPORTANT:
             * Do NOT delete oldPublicId here.
             *
             * It is now a version.
             */

            triggerProcessing(saved);

            return mapper.toResponse(saved, access.role());

        } catch (RuntimeException ex) {

            cloudinary.deleteQuietly(uploaded.publicId(), uploaded.resourceType());

            throw ex;
        }
    }

    // -------------------------------------------------------------------------
    // VERSION HISTORY
    // -------------------------------------------------------------------------

    public List<VersionResponse> listVersions(UUID documentId, UUID userId) {

        accessService.requireAccess(documentId, userId, DocumentAction.EDIT);

        return versionRepository.findByDocumentIdOrderByVersionNoDesc(documentId).stream().map(VersionResponse::from)
                .toList();
    }

    // -------------------------------------------------------------------------
    // DOWNLOAD VERSION
    // -------------------------------------------------------------------------

    public DownloadResult downloadVersion(UUID documentId, UUID versionId, UUID userId) {

        Document document = accessService.requireAccess(documentId, userId, DocumentAction.EDIT).document();

        DocumentVersion version = requireVersion(documentId, versionId);

        CloudinaryStorageService.OpenedAsset asset = cloudinary.open(version.getCloudinaryPublicId(),
                version.getResourceType());

        return new DownloadResult(document, asset);
    }

    // -------------------------------------------------------------------------
    // RESTORE VERSION
    // -------------------------------------------------------------------------

    public DocumentResponse restoreVersion(UUID documentId, UUID versionId, UUID userId) {

        var access = accessService.requireAccess(documentId, userId, DocumentAction.EDIT);

        Document document = access.document();

        DocumentVersion version = requireVersion(documentId, versionId);

        String currentPublicId = document.getCloudinaryPublicId();

        String currentResourceType = document.getResourceType();

        long currentSize = document.getSizeBytes();

        Document saved = transactionTemplate.execute(status -> {

            /*
             * Archive current content before restore.
             */
            DocumentVersion current = new DocumentVersion();

            current.setDocumentId(documentId);

            current.setCloudinaryPublicId(currentPublicId);

            current.setResourceType(currentResourceType);

            current.setSizeBytes(currentSize);

            Integer max = versionRepository.maxVersionNo(documentId);

            current.setVersionNo(max == null ? 1 : max + 1);

            versionRepository.save(current);

            /*
             * Make selected version current.
             */
            document.setCloudinaryPublicId(version.getCloudinaryPublicId());

            document.setResourceType(version.getResourceType());

            document.setSizeBytes(version.getSizeBytes());

            document.setStatus(initialStatus());

            document.setCategory(null);

            keywordRepository.deleteByDocumentId(documentId);

            return documentRepository.save(document);
        });

        if (saved == null) {
            throw new IllegalStateException("Failed to restore version");
        }

        triggerProcessing(saved);

        return mapper.toResponse(saved, access.role());
    }

    // -------------------------------------------------------------------------
// REPROCESS
// -------------------------------------------------------------------------

public DocumentResponse reprocess(UUID documentId, UUID userId) {

    if (!processing.isEnabled()) {
        throw new IllegalStateException(
                "AI document processing is disabled"
        );
    }

    var access = accessService.requireAccess(
            documentId,
            userId,
            DocumentAction.EDIT
    );

    Document document = access.document();

    if (document.getStatus() == DocumentStatus.PROCESSING) {
        return mapper.toResponse(
                document,
                access.role()
        );
    }

    int updated = documentRepository.markProcessing(
            documentId,
            DocumentStatus.PROCESSING
    );

    if (updated == 0) {

        Document latest = documentRepository.findById(documentId)
                .orElseThrow(() ->
                        new IllegalStateException("Document not found"));

        if (latest.getStatus() == DocumentStatus.PROCESSING) {
            return mapper.toResponse(
                    latest,
                    access.role()
            );
        }

        throw new IllegalStateException(
                "Unable to start document reprocessing"
        );
    }

    Document latest = documentRepository.findById(documentId)
            .orElseThrow(() ->
                    new IllegalStateException("Document not found"));

    triggerProcessing(latest);

    return mapper.toResponse(
            latest,
            access.role()
    );
}
    // -------------------------------------------------------------------------
    // TRASH
    // -------------------------------------------------------------------------

    /**
     * Moves a document to Trash.
     *
     * The document and its Cloudinary assets are preserved.
     * Nothing is permanently deleted here.
     */
    public void delete(UUID documentId, UUID userId) {

        Document document = documentRepository
                .findById(documentId)
                .orElseThrow(() -> new IllegalArgumentException("Document not found"));

        if (!document.getOwnerId().equals(userId)) {
            throw new IllegalArgumentException("Document not found");
        }

        if (document.isDeleted()) {
            return;
        }

        document.setDeleted(true);
        document.setDeletedAt(java.time.Instant.now());
        document.setDeletedBy(userId);

        documentRepository.save(document);
    }

    /**
     * Lists documents currently in the user's Trash.
     */
    public Page<DocumentResponse> trash(
            UUID userId,
            int page,
            int size) {

        if (page < 0) {
            throw new IllegalArgumentException("Page must be >= 0");
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException("Size must be between 1 and 100");
        }

        Pageable pageable = PageRequest.of(
                page,
                size);

        Page<Document> documents = documentRepository.findByOwnerIdAndDeletedTrueOrderByDeletedAtDesc(
                userId,
                pageable);

        return documents.map(document -> mapper.toResponse(
                document,
                DocumentRole.OWNER));
    }

    /**
     * Restores a document from Trash.
     */
    public DocumentResponse restoreFromTrash(
            UUID documentId,
            UUID userId) {

        Document document = documentRepository
                .findById(documentId)
                .orElseThrow(() -> new IllegalArgumentException("Document not found"));

        // Only the owner can restore from Trash.
        if (!document.getOwnerId().equals(userId)) {
            throw new IllegalArgumentException("Document not found");
        }

        if (!document.isDeleted()) {
            throw new IllegalArgumentException(
                    "Document is not in Trash");
        }

        document.setDeleted(false);
        document.setDeletedAt(null);
        document.setDeletedBy(null);

        Document saved = documentRepository.save(document);

        return mapper.toResponse(
                saved,
                DocumentRole.OWNER);
    }

    /**
     * Permanently deletes a document from Trash.
     *
     * This removes:
     * - current Cloudinary asset
     * - all historical version assets
     * - permissions
     * - keywords
     * - versions
     * - document record
     */
    public void permanentlyDelete(
            UUID documentId,
            UUID userId) {

        Document document = documentRepository
                .findById(documentId)
                .orElseThrow(() -> new IllegalArgumentException("Document not found"));

        if (!document.getOwnerId().equals(userId)) {
            throw new IllegalArgumentException("Document not found");
        }

        if (!document.isDeleted()) {
            throw new IllegalArgumentException(
                    "Document must be in Trash before permanent deletion");
        }

        List<CloudinaryStorageService.StoredAsset> assets = new ArrayList<>();

        // Current asset
        assets.add(
                new CloudinaryStorageService.StoredAsset(
                        document.getCloudinaryPublicId(),
                        document.getResourceType()));

        // Historical versions
        versionRepository
                .findByDocumentIdOrderByVersionNoDesc(documentId)
                .forEach(version -> assets.add(
                        new CloudinaryStorageService.StoredAsset(
                                version.getCloudinaryPublicId(),
                                version.getResourceType())));

        transactionTemplate.executeWithoutResult(status -> {

            permissionRepository.deleteByDocumentId(documentId);

            keywordRepository.deleteByDocumentId(documentId);

            versionRepository.deleteByDocumentId(documentId);

            documentRepository.delete(document);

            TransactionSynchronizationManager
                    .registerSynchronization(
                            new TransactionSynchronization() {

                                @Override
                                public void afterCommit() {

                                    assets.forEach(asset -> cloudinary.deleteQuietly(
                                            asset.publicId(),
                                            asset.resourceType()));
                                }
                            });
        });
    }

    // -------------------------------------------------------------------------
    // DOWNLOAD
    // -------------------------------------------------------------------------

    public DownloadResult download(UUID documentId, UUID userId) {

        var access = accessService.requireAccess(documentId, userId, DocumentAction.VIEW);

        Document document = access.document();

        CloudinaryStorageService.OpenedAsset asset = cloudinary.open(document.getCloudinaryPublicId(),
                document.getResourceType());

        return new DownloadResult(document, asset);
    }

    // -------------------------------------------------------------------------
    // PROCESSING
    // -------------------------------------------------------------------------

    private void triggerProcessing(Document document) {

    if (!processing.isEnabled()) {
        return;
    }

    try {
        processing.processAsync(document.getId());
    } catch (TaskRejectedException ex) {

        processing.markFailed(
                document.getId(),
                document.getCloudinaryPublicId()
        );

        throw new IllegalStateException(
                "AI processing task could not be started",
                ex
        );
    }
}

    // -------------------------------------------------------------------------
    // HELPERS
    // -------------------------------------------------------------------------

    private DocumentStatus initialStatus() {

        return aiEnabled ? DocumentStatus.PROCESSING : DocumentStatus.READY;
    }

    private String resourceType(FileTypePolicy.FileType fileType) {

        return fileType.image() ? "image" : "raw";
    }

    private String buildPublicId(UUID ownerId, FileTypePolicy.FileType fileType) {

        String id = "zenstore/" + ownerId + "/" + UUID.randomUUID();

        return fileType.image() ? id : id + "." + fileType.extension();
    }

    private void requireOwnedFolder(UUID folderId, UUID userId) {

        folderRepository.findByIdAndOwnerId(folderId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Folder not found"));
    }

    private DocumentVersion requireVersion(UUID documentId, UUID versionId) {

        return versionRepository.findByIdAndDocumentId(versionId, documentId)
                .orElseThrow(() -> new IllegalArgumentException("Version not found"));
    }

    private void requireFile(MultipartFile file) {

        if (file == null || file.isEmpty()) {

            throw new IllegalArgumentException("File must not be empty");
        }
    }

    private byte[] readBytes(MultipartFile file) {

        try {

            return file.getBytes();

        } catch (IOException ex) {

            throw new UncheckedIOException("Failed to read uploaded file", ex);
        }
    }

    private String sanitizeName(String raw) {

        if (raw == null) {

            throw new IllegalArgumentException("File name is required");
        }

        String name = raw.replace('\\', '/');

        name = name.substring(name.lastIndexOf('/') + 1);

        name = name.replaceAll("\\p{Cntrl}", "").trim();

        if (name.isEmpty()) {

            throw new IllegalArgumentException("File name is required");
        }

        if (name.length() > 255) {

            throw new IllegalArgumentException("File name must be at most 255 characters");
        }

        return name;
    }

    private String escapeLike(String value) {
        return value
                .replace("!", "!!")
                .replace("%", "!%")
                .replace("_", "!_");
    }
}