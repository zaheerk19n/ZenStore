package com.zenstore.service;

import com.zenstore.common.ApiException;
import com.zenstore.common.PageResponse;
import com.zenstore.document.*;
import com.zenstore.document.FileTypePolicy.FileType;
import com.zenstore.dto.DocumentResponse;
import com.zenstore.dto.DownloadResult;
import com.zenstore.entity.Document;
import com.zenstore.enums.DocumentAction;
import com.zenstore.repository.DocumentRepository;
import com.zenstore.storage.CloudinaryStorageService;
import com.zenstore.storage.CloudinaryStorageService.StoredAsset;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.UUID;

@Service
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final DocumentAccessService access;
    private final CloudinaryStorageService storage;
    private final FileTypePolicy fileTypes;

    public DocumentService(DocumentRepository documentRepository,
                           DocumentAccessService access,
                           CloudinaryStorageService storage,
                           FileTypePolicy fileTypes) {
        this.documentRepository = documentRepository;
        this.access = access;
        this.storage = storage;
        this.fileTypes = fileTypes;
    }

    // Deliberately not @Transactional: we do not want a DB connection held open during network calls
    // to Cloudinary. Each repository call is its own short transaction, and failures are compensated.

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
        try {
            return DocumentResponse.from(documentRepository.save(doc));
        } catch (RuntimeException e) {
            storage.deleteQuietly(asset.publicId(), asset.resourceType()); // don't leave an orphan behind
            throw e;
        }
    }

    public PageResponse<DocumentResponse> list(UUID userId, String q, int page, int size) {
        Pageable pageable = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "updatedAt"));

        Page<Document> result = (q == null || q.isBlank())
                ? documentRepository.findByOwnerId(userId, pageable)
                : documentRepository.findByOwnerIdAndNameContainingIgnoreCase(userId, q.trim(), pageable);
        return PageResponse.from(result, DocumentResponse::from);
    }

    public DocumentResponse get(UUID userId, UUID documentId) {
        return DocumentResponse.from(access.requireAccess(documentId, userId, DocumentAction.VIEW));
    }

    public DocumentResponse rename(UUID userId, UUID documentId, String newName) {
        Document doc = access.requireAccess(documentId, userId, DocumentAction.EDIT);
        doc.setName(sanitizeName(newName));
        return DocumentResponse.from(documentRepository.save(doc));
    }

    /** Replaces the file behind a document. The new file must be the same type as the original. */
    public DocumentResponse replaceContent(UUID userId, UUID documentId, MultipartFile file) {
        Document doc = access.requireAccess(documentId, userId, DocumentAction.EDIT);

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

        Document saved;
        try {
            saved = documentRepository.save(doc);
        } catch (RuntimeException e) {
            storage.deleteQuietly(asset.publicId(), asset.resourceType());
            throw e;
        }
        storage.deleteQuietly(oldPublicId, oldResourceType);
        return DocumentResponse.from(saved);
    }

    public void delete(UUID userId, UUID documentId) {
        Document doc = access.requireAccess(documentId, userId, DocumentAction.MANAGE);
        documentRepository.delete(doc);
        storage.deleteQuietly(doc.getCloudinaryPublicId(), doc.getResourceType());
    }

    /** The caller must close the returned stream. */
    public DownloadResult download(UUID userId, UUID documentId) {
        Document doc = access.requireAccess(documentId, userId, DocumentAction.VIEW);
        return new DownloadResult(doc, storage.open(doc.getCloudinaryPublicId(), doc.getResourceType()));
    }

    // ---------- helpers ----------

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
