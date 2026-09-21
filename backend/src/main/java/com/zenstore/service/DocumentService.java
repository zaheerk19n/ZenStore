package com.zenstore.service;

import com.zenstore.document.FileTypePolicy;
import com.zenstore.dto.DocumentResponse;
import com.zenstore.dto.DownloadResult;
import com.zenstore.dto.RenameRequest;
import com.zenstore.entity.Document;
import com.zenstore.enums.DocumentAction;
import com.zenstore.enums.DocumentRole;
import com.zenstore.enums.DocumentStatus;
import com.zenstore.mapper.DocumentMapper;
import com.zenstore.repository.DocumentKeywordRepository;
import com.zenstore.repository.DocumentPermissionRepository;
import com.zenstore.repository.DocumentRepository;
import com.zenstore.storage.CloudinaryStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.task.TaskRejectedException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final DocumentPermissionRepository permissionRepository;
    private final DocumentKeywordRepository keywordRepository;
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

    public DocumentResponse upload(
            UUID userId,
            MultipartFile file
    ) {
        requireFile(file);

        String fileName = sanitizeName(
                file.getOriginalFilename()
        );

        byte[] content = readBytes(file);

        FileTypePolicy.FileType fileType =
                fileTypePolicy.resolve(fileName);

        String mimeType = fileType.mimeType();
        String resourceType = resourceType(fileType);

        String newPublicId = buildPublicId();

        CloudinaryStorageService.StoredAsset uploaded =
                cloudinary.upload(
                        content,
                        newPublicId,
                        resourceType
                );

        try {
            Document saved = transactionTemplate.execute(status -> {

                Document document = new Document();

                document.setOwnerId(userId);
                document.setName(fileName);
                document.setMimeType(mimeType);
                document.setSizeBytes(content.length);
                document.setCloudinaryPublicId(
                        uploaded.publicId()
                );
                document.setResourceType(
                        uploaded.resourceType()
                );

                document.setStatus(
                        initialStatus()
                );

                return documentRepository.save(document);
            });

            if (saved == null) {
                throw new IllegalStateException(
                        "Failed to create document"
                );
            }

            triggerProcessing(saved);

            return mapper.toResponse(
                    saved,
                    DocumentRole.OWNER
            );

        } catch (RuntimeException ex) {
            cloudinary.deleteQuietly(
                    uploaded.publicId(),
                    uploaded.resourceType()
            );

            throw ex;
        }
    }

    // -------------------------------------------------------------------------
    // LIST
    // -------------------------------------------------------------------------

    public Page<DocumentResponse> list(
            UUID userId,
            String search,
            Pageable pageable
    ) {
        Page<Document> documents;

        if (search == null || search.isBlank()) {

            documents = documentRepository.findByOwnerId(
                    userId,
                    pageable
            );

        } else {

            documents =
                    documentRepository
                            .findByOwnerIdAndNameContainingIgnoreCase(
                                    userId,
                                    search.trim(),
                                    pageable
                            );
        }

        return documents.map(
                document -> mapper.toResponse(
                        document,
                        DocumentRole.OWNER
                )
        );
    }

    // -------------------------------------------------------------------------
    // GET
    // -------------------------------------------------------------------------

    public DocumentResponse get(
            UUID documentId,
            UUID userId
    ) {
        var access = accessService.requireAccess(
                documentId,
                userId,
                DocumentAction.VIEW
        );

        return mapper.toResponse(
                access.document(),
                access.role()
        );
    }

    // -------------------------------------------------------------------------
    // RENAME
    // -------------------------------------------------------------------------

    public DocumentResponse rename(
            UUID documentId,
            UUID userId,
            RenameRequest request
    ) {
        var access = accessService.requireAccess(
                documentId,
                userId,
                DocumentAction.EDIT
        );

        Document document = access.document();

        String newName = sanitizeName(
                request.name()
        );

        document.setName(newName);

        Document saved =
                documentRepository.save(document);

        return mapper.toResponse(
                saved,
                access.role()
        );
    }

    // -------------------------------------------------------------------------
    // REPLACE CONTENT
    // -------------------------------------------------------------------------

    public DocumentResponse replaceContent(
            UUID documentId,
            UUID userId,
            MultipartFile file
    ) {
        requireFile(file);

        var access = accessService.requireAccess(
                documentId,
                userId,
                DocumentAction.EDIT
        );

        Document document = access.document();

        String fileName = sanitizeName(
                file.getOriginalFilename()
        );

        byte[] content = readBytes(file);

        FileTypePolicy.FileType fileType =
                fileTypePolicy.resolve(fileName);

        String mimeType = fileType.mimeType();
        String resourceType = resourceType(fileType);

        if (!document.getMimeType().equalsIgnoreCase(mimeType)) {
            throw new IllegalArgumentException(
                    "Replacement file must have the same MIME type"
            );
        }

        String oldPublicId =
                document.getCloudinaryPublicId();

        String oldResourceType =
                document.getResourceType();

        String newPublicId = buildPublicId();

        CloudinaryStorageService.StoredAsset uploaded =
                cloudinary.upload(
                        content,
                        newPublicId,
                        resourceType
                );

        try {
            Document saved = transactionTemplate.execute(status -> {

                document.setName(fileName);

                document.setMimeType(mimeType);

                document.setSizeBytes(
                        content.length
                );

                document.setCloudinaryPublicId(
                        uploaded.publicId()
                );

                document.setResourceType(
                        uploaded.resourceType()
                );

                document.setCategory(null);

                document.setStatus(
                        initialStatus()
                );

                Document updated =
                        documentRepository.save(document);

                /*
                 * Keyword deletion belongs inside the same DB
                 * transaction as the document update.
                 */
                keywordRepository.deleteByDocumentId(
                        documentId
                );

                return updated;
            });

            if (saved == null) {
                throw new IllegalStateException(
                        "Failed to replace document content"
                );
            }

            /*
             * DB transaction has successfully committed.
             * The old asset is no longer referenced by the DB.
             */
            cloudinary.deleteQuietly(
                    oldPublicId,
                    oldResourceType
            );

            triggerProcessing(saved);

            return mapper.toResponse(
                    saved,
                    access.role()
            );

        } catch (RuntimeException ex) {

            /*
             * The new asset was uploaded but DB update failed.
             * Remove the new asset to avoid an orphan.
             */
            cloudinary.deleteQuietly(
                    uploaded.publicId(),
                    uploaded.resourceType()
            );

            throw ex;
        }
    }

    // -------------------------------------------------------------------------
    // REPROCESS
    // -------------------------------------------------------------------------

    public DocumentResponse reprocess(
            UUID documentId,
            UUID userId
    ) {
        if (!aiEnabled) {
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

        if (document.getStatus() ==
                DocumentStatus.PROCESSING) {

            return mapper.toResponse(
                    document,
                    access.role()
            );
        }

        int updated =
                documentRepository.markProcessing(
                        document.getId(),
                        DocumentStatus.PROCESSING
                );

        if (updated == 0) {

            Document latest =
                    documentRepository
                            .findById(documentId)
                            .orElseThrow(() ->
                                    new IllegalStateException(
                                            "Document not found"
                                    )
                            );

            return mapper.toResponse(
                    latest,
                    access.role()
            );
        }

        document.setStatus(
                DocumentStatus.PROCESSING
        );

        triggerProcessing(document);

        return mapper.toResponse(
                document,
                access.role()
        );
    }

    // -------------------------------------------------------------------------
    // DELETE
    // -------------------------------------------------------------------------

    public void delete(
            UUID documentId,
            UUID userId
    ) {
        var access = accessService.requireAccess(
                documentId,
                userId,
                DocumentAction.MANAGE
        );

        Document document = access.document();

        String publicId =
                document.getCloudinaryPublicId();

        String resourceType =
                document.getResourceType();

        transactionTemplate.executeWithoutResult(status -> {

            permissionRepository.deleteByDocumentId(
                    documentId
            );

            keywordRepository.deleteByDocumentId(
                    documentId
            );

            documentRepository.delete(document);
        });

        /*
         * Only delete external storage after the DB
         * transaction successfully commits.
         */
        cloudinary.deleteQuietly(
                publicId,
                resourceType
        );
    }

    // -------------------------------------------------------------------------
    // DOWNLOAD
    // -------------------------------------------------------------------------

    public DownloadResult download(
            UUID documentId,
            UUID userId
    ) {
        var access = accessService.requireAccess(
                documentId,
                userId,
                DocumentAction.VIEW
        );

        Document document = access.document();

        CloudinaryStorageService.OpenedAsset asset =
                cloudinary.open(
                        document.getCloudinaryPublicId(),
                        document.getResourceType()
                );

        return new DownloadResult(
                document,
                asset
        );
    }

    // -------------------------------------------------------------------------
    // PROCESSING
    // -------------------------------------------------------------------------

    private void triggerProcessing(
            Document document
    ) {
        if (!aiEnabled) {
            return;
        }

        try {
            processing.processAsync(
                    document.getId()
            );

        } catch (TaskRejectedException ex) {

            processing.markFailed(
                    document.getId(),
                    document.getCloudinaryPublicId()
            );
        }
    }

    // -------------------------------------------------------------------------
    // HELPERS
    // -------------------------------------------------------------------------

    private DocumentStatus initialStatus() {
        return aiEnabled
                ? DocumentStatus.PROCESSING
                : DocumentStatus.READY;
    }

    private String resourceType(
            FileTypePolicy.FileType fileType
    ) {
        return fileType.image()
                ? "image"
                : "raw";
    }

    private String buildPublicId() {
        return UUID.randomUUID().toString();
    }

    private void requireFile(
            MultipartFile file
    ) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(
                    "File must not be empty"
            );
        }
    }

    private byte[] readBytes(
            MultipartFile file
    ) {
        try {
            return file.getBytes();

        } catch (IOException ex) {
            throw new UncheckedIOException(
                    "Failed to read uploaded file",
                    ex
            );
        }
    }

    private String sanitizeName(
            String name
    ) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException(
                    "File name must not be empty"
            );
        }

        String sanitized = name
                .replace("\\", "_")
                .replace("/", "_")
                .replace("..", "_")
                .trim();

        if (sanitized.isBlank()) {
            throw new IllegalArgumentException(
                    "Invalid file name"
            );
        }

        return sanitized;
    }
}