package com.zenstore.service;

import com.zenstore.common.ApiException;
import com.zenstore.common.PageResponse;
import com.zenstore.document.FileTypePolicy;
import com.zenstore.document.FileTypePolicy.FileType;
import com.zenstore.dto.DocumentAccess;
import com.zenstore.dto.DocumentResponse;
import com.zenstore.dto.DownloadResult;
import com.zenstore.entity.Document;
import com.zenstore.enums.DocumentAction;
import com.zenstore.enums.DocumentRole;
import com.zenstore.enums.DocumentStatus;
import com.zenstore.mapper.DocumentMapper;
import com.zenstore.repository.DocumentKeywordRepository;
import com.zenstore.repository.DocumentPermissionRepository;
import com.zenstore.repository.DocumentRepository;
import com.zenstore.service.DocumentProcessingService;
import com.zenstore.storage.CloudinaryStorageService;
import com.zenstore.storage.CloudinaryStorageService.StoredAsset;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.task.TaskRejectedException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.UUID;

@Service
public class DocumentService {

    private static final Logger log = LoggerFactory.getLogger(DocumentService.class);

    private final DocumentRepository documentRepository;
    private final DocumentPermissionRepository permissionRepository;
    private final DocumentKeywordRepository keywordRepository;
    private final DocumentAccessService access;
    private final DocumentMapper mapper;
    private final DocumentProcessingService processing;
    private final CloudinaryStorageService storage;
    private final FileTypePolicy fileTypes;
    private final TransactionTemplate tx;

    public DocumentService(DocumentRepository documentRepository,
                           DocumentPermissionRepository permissionRepository,
                           DocumentKeywordRepository keywordRepository,
                           DocumentAccessService access,
                           DocumentMapper mapper,
                           DocumentProcessingService processing,
                           CloudinaryStorageService storage,
                           FileTypePolicy fileTypes,
                           TransactionTemplate tx) {
        this.documentRepository = documentRepository;
        this.permissionRepository = permissionRepository;
        this.keywordRepository = keywordRepository;
        this.access = access;
        this.mapper = mapper;
        this.processing = processing;
        this.storage = storage;
        this.fileTypes = fileTypes;
        this.tx = tx;
    }

    // Not @Transactional on purpose: no DB connection is held open during network calls to Cloudinary
    // or the AI service. Each repository call is its own short transaction, and failures are compensated.

    public DocumentResponse upload(UUID userId, MultipartFile file) {
        String name = sanitizeName(requireFile(file).getOriginalFilename());
        FileType type = fileTypes.resolve(name);
        byte[] bytes = readBytes(file);

        StoredAsset asset = storage.upload(bytes, newPublicId(userId, type), resourceTypeOf(type));

        Document doc = new Document();
        doc.setOwnerId(userId);
        doc.setName(name);
        doc.setMimeType(type.mimeType());
        doc.setSizeBytes(bytes.length);
        doc.setCloudinaryPublicId(asset.publicId());
        doc.setResourceType(asset.resourceType());
        doc.setStatus(initialStatus());

        Document saved;
        try {
            saved = documentRepository.save(doc);
        } catch (RuntimeException e) {
            storage.deleteQuietly(asset.publicId(), asset.resourceType()); // don't leave an orphan behind
            throw e;
        }
        triggerProcessing(saved); // only after the row is committed
        return mapper.toResponse(saved, DocumentRole.OWNER);
    }

    /** Documents owned by the user. Documents shared with them are listed by ShareService. */
    public PageResponse<DocumentResponse> list(UUID userId, String q, int page, int size) {
        Pageable pageable = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "updatedAt"));

        Page<Document> result = (q == null || q.isBlank())
                ? documentRepository.findByOwnerId(userId, pageable)
                : documentRepository.findByOwnerIdAndNameContainingIgnoreCase(userId, q.trim(), pageable);
        return PageResponse.of(result, mapper.toResponses(result.getContent(), d -> DocumentRole.OWNER));
    }

    public DocumentResponse get(UUID userId, UUID documentId) {
        DocumentAccess a = access.requireAccess(documentId, userId, DocumentAction.VIEW);
        return mapper.toResponse(a.document(), a.role());
    }

    public DocumentResponse rename(UUID userId, UUID documentId, String newName) {
        DocumentAccess a = access.requireAccess(documentId, userId, DocumentAction.EDIT);
        Document doc = a.document();
        doc.setName(sanitizeName(newName));
        return mapper.toResponse(documentRepository.save(doc), a.role());
    }

    /** Replaces the file behind a document. The new file must be the same type as the original. */
    public DocumentResponse replaceContent(UUID userId, UUID documentId, MultipartFile file) {
        DocumentAccess a = access.requireAccess(documentId, userId, DocumentAction.EDIT);
        Document doc = a.document();

        String newFileName = sanitizeName(requireFile(file).getOriginalFilename());
        FileType type = fileTypes.resolve(newFileName);
        if (!type.mimeType().equals(doc.getMimeType())) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "The replacement must be the same type of file as the original");
        }
        byte[] bytes = readBytes(file);

        String oldPublicId = doc.getCloudinaryPublicId();
        String oldResourceType = doc.getResourceType();

        StoredAsset asset = storage.upload(bytes, newPublicId(doc.getOwnerId(), type), resourceTypeOf(type));
        doc.setCloudinaryPublicId(asset.publicId());
        doc.setResourceType(asset.resourceType());
        doc.setSizeBytes(bytes.length);
        doc.setCategory(null); // old category/keywords describe the old content
        doc.setStatus(initialStatus());

        Document saved;
        try {
            saved = documentRepository.save(doc);
        } catch (RuntimeException e) {
            storage.deleteQuietly(asset.publicId(), asset.resourceType());
            throw e;
        }
        keywordRepository.deleteByDocumentId(saved.getId());
        storage.deleteQuietly(oldPublicId, oldResourceType);
        triggerProcessing(saved);
        return mapper.toResponse(saved, a.role());
    }

    /** Re-runs categorization, e.g. after a FAILED status. Needs EDIT permission. */
    public DocumentResponse reprocess(UUID userId, UUID documentId) {
        if (!processing.isEnabled()) {
            throw new ApiException(HttpStatus.CONFLICT, "AI processing is disabled");
        }
        DocumentAccess a = access.requireAccess(documentId, userId, DocumentAction.EDIT);
        Document doc = a.document();
        if (doc.getStatus() != DocumentStatus.PROCESSING) {
            doc.setStatus(DocumentStatus.PROCESSING);
            doc = documentRepository.save(doc);
            triggerProcessing(doc);
        }
        return mapper.toResponse(doc, a.role());
    }

    /** Owner only. Removes shares, keywords and the row in one transaction, then the stored file. */
    public void delete(UUID userId, UUID documentId) {
        Document doc = access.requireAccess(documentId, userId, DocumentAction.MANAGE).document();
        tx.executeWithoutResult(status -> {
            permissionRepository.deleteByDocumentId(doc.getId());
            keywordRepository.deleteByDocumentId(doc.getId());
            documentRepository.delete(doc);
        });
        storage.deleteQuietly(doc.getCloudinaryPublicId(), doc.getResourceType());
    }

    /** The caller must close the returned stream. */
    public DownloadResult download(UUID userId, UUID documentId) {
        Document doc = access.requireAccess(documentId, userId, DocumentAction.VIEW).document();
        return new DownloadResult(doc, storage.open(doc.getCloudinaryPublicId(), doc.getResourceType()));
    }

    // ---------- helpers ----------

    private DocumentStatus initialStatus() {
        return processing.isEnabled() ? DocumentStatus.PROCESSING : DocumentStatus.READY;
    }

    private void triggerProcessing(Document doc) {
        if (!processing.isEnabled() || doc.getStatus() != DocumentStatus.PROCESSING) {
            return;
        }
        try {
            processing.processAsync(doc.getId());
        } catch (TaskRejectedException e) {
            log.warn("AI queue is full; document {} marked FAILED (can be retried)", doc.getId());
            processing.markFailed(doc.getId(), doc.getCloudinaryPublicId());
        }
    }

    private static MultipartFile requireFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No file was provided or the file is empty");
        }
        return file;
    }

    private static byte[] readBytes(MultipartFile file) {
        try {
            return file.getBytes();
        } catch (IOException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Could not read the uploaded file");
        }
    }

    /** Strips any path, control characters and surrounding whitespace from a user-supplied name. */
    static String sanitizeName(String raw) {
        if (raw == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "File name is required");
        }
        String name = raw.replace('\\', '/');
        name = name.substring(name.lastIndexOf('/') + 1).replaceAll("\\p{Cntrl}", "").trim();
        if (name.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "File name is required");
        }
        if (name.length() > 255) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "File name must be at most 255 characters");
        }
        return name;
    }

    private static String resourceTypeOf(FileType type) {
        return type.image() ? "image" : "raw";
    }

    /** Server-generated, so user input never influences storage paths. Raw assets keep their extension. */
    private static String newPublicId(UUID ownerId, FileType type) {
        String id = "zenstore/" + ownerId + "/" + UUID.randomUUID();
        return type.image() ? id : id + "." + type.extension();
    }
}
