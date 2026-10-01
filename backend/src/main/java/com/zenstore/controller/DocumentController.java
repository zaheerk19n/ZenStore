package com.zenstore.controller;

import com.zenstore.document.FileTypePolicy;
import com.zenstore.dto.*;
import com.zenstore.entity.Document;
import com.zenstore.enums.SearchScope;
import com.zenstore.service.DocumentService;

import jakarta.validation.Valid;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final DocumentService documentService;
    private final FileTypePolicy fileTypes;

    public DocumentController(
            DocumentService documentService,
            FileTypePolicy fileTypes
    ) {
        this.documentService = documentService;
        this.fileTypes = fileTypes;
    }

    /**
     * Upload a document.
     * Optional folderId places the document directly into the caller's folder.
     */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DocumentResponse> upload(
            @AuthenticationPrincipal AuthUser user,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folderId", required = false) UUID folderId
    ) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(documentService.upload(user.id(), file, folderId));
    }

    /**
     * List documents visible to the caller.
     * Includes owned and shared documents.
     * Supports search, category, folder and root-level filtering.
     */
    @GetMapping
    public Object list(
            @AuthenticationPrincipal AuthUser user,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) UUID folderId,
            @RequestParam(defaultValue = "false") boolean root,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return documentService.search(
                user.id(),
                SearchScope.ALL,
                q,
                category,
                root,
                folderId,
                page,
                size
        );
    }

    /**
     * Search documents visible to the caller.
     * scope can be ALL, OWNED or SHARED.
     */
    @GetMapping("/search")
    public Object search(
            @AuthenticationPrincipal AuthUser user,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String scope,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return documentService.search(
                user.id(),
                SearchScope.parse(scope),
                q,
                category,
                false,
                null,
                page,
                size
        );
    }

    /**
     * Returns category counts for the caller's visible documents.
     */
    @GetMapping("/categories")
    public List<CategoryCount> categories(
            @AuthenticationPrincipal AuthUser user
    ) {
        return documentService.categories(user.id());
    }

    /**
     * Returns the caller's most recently updated documents.
     */
    @GetMapping("/recent")
    public Object recent(
            @AuthenticationPrincipal AuthUser user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "6") int size
    ) {
        return documentService.recent(
                user.id(),
                page,
                size
        );
    }

    @GetMapping("/{id}")
    public DocumentResponse get(
            @AuthenticationPrincipal AuthUser user,
            @PathVariable UUID id
    ) {
        return documentService.get(id, user.id());
    }

    @PatchMapping("/{id}")
    public DocumentResponse rename(
            @AuthenticationPrincipal AuthUser user,
            @PathVariable UUID id,
            @Valid @RequestBody RenameRequest req
    ) {
        return documentService.rename(
                id,
                user.id(),
                req
        );
    }

    /**
     * Moves a document to a folder.
     * folderId = null moves it to the top level.
     */
    @PostMapping("/{id}/move")
    public DocumentResponse move(
            @AuthenticationPrincipal AuthUser user,
            @PathVariable UUID id,
            @RequestBody MoveDocumentRequest req
    ) {
        return documentService.move(
                id,
                user.id(),
                req.folderId()
        );
    }

    @PutMapping(
            value = "/{id}/content",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public DocumentResponse replaceContent(
            @AuthenticationPrincipal AuthUser user,
            @PathVariable UUID id,
            @RequestParam("file") MultipartFile file
    ) {
        return documentService.replaceContent(
                id,
                user.id(),
                file
        );
    }

    /**
     * Re-queues AI categorization and keyword extraction.
     * Returns 202; processing happens asynchronously.
     */
    @PostMapping("/{id}/reprocess")
    public ResponseEntity<DocumentResponse> reprocess(
            @AuthenticationPrincipal AuthUser user,
            @PathVariable UUID id
    ) {
        return ResponseEntity
                .accepted()
                .body(documentService.reprocess(id, user.id()));
    }

    /**
     * Moves a document to Trash.
     *
     * The document is soft-deleted and its Cloudinary assets are preserved.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal AuthUser user,
            @PathVariable UUID id
    ) {
        documentService.delete(id, user.id());
        return ResponseEntity.noContent().build();
    }

    // -------------------------------------------------------------------------
    // TRASH
    // -------------------------------------------------------------------------

    /**
     * Lists documents currently in the caller's Trash.
     *
     * GET /api/documents/trash
     */
    @GetMapping("/trash")
    public Object trash(
            @AuthenticationPrincipal AuthUser user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return documentService.trash(
                user.id(),
                page,
                size
        );
    }

    /**
     * Restores a document from Trash.
     *
     * POST /api/documents/trash/{id}/restore
     */
    @PostMapping("/trash/{id}/restore")
    public DocumentResponse restoreFromTrash(
            @AuthenticationPrincipal AuthUser user,
            @PathVariable UUID id
    ) {
        return documentService.restoreFromTrash(
                id,
                user.id()
        );
    }

    /**
     * Permanently deletes a document from Trash.
     *
     * DELETE /api/documents/trash/{id}
     */
    @DeleteMapping("/trash/{id}")
    public ResponseEntity<Void> permanentlyDelete(
            @AuthenticationPrincipal AuthUser user,
            @PathVariable UUID id
    ) {
        documentService.permanentlyDelete(
                id,
                user.id()
        );

        return ResponseEntity.noContent().build();
    }

    /**
     * Streams the current document content.
     * Inline for previewable files unless download=true.
     */
    @GetMapping("/{id}/content")
    public ResponseEntity<InputStreamResource> content(
            @AuthenticationPrincipal AuthUser user,
            @PathVariable UUID id,
            @RequestParam(defaultValue = "false") boolean download
    ) {
        DownloadResult result = documentService.download(
                id,
                user.id()
        );

        return stream(
                result.document(),
                result.asset(),
                download
        );
    }

    // -------------------------------------------------------------------------
    // VERSION HISTORY
    // -------------------------------------------------------------------------

    /**
     * Lists document versions.
     */
    @GetMapping("/{id}/versions")
    public List<VersionResponse> versions(
            @AuthenticationPrincipal AuthUser user,
            @PathVariable UUID id
    ) {
        return documentService.listVersions(
                id,
                user.id()
        );
    }

    /**
     * Downloads/streams a specific document version.
     */
    @GetMapping("/{id}/versions/{versionId}/content")
    public ResponseEntity<InputStreamResource> versionContent(
            @AuthenticationPrincipal AuthUser user,
            @PathVariable UUID id,
            @PathVariable UUID versionId,
            @RequestParam(defaultValue = "false") boolean download
    ) {
        DownloadResult result =
                documentService.downloadVersion(
                        id,
                        versionId,
                        user.id()
                );

        return stream(
                result.document(),
                result.asset(),
                download
        );
    }

    /**
     * Restores an old version and makes it current.
     * The current file is preserved as a new version.
     */
    @PostMapping("/{id}/versions/{versionId}/restore")
    public DocumentResponse restore(
            @AuthenticationPrincipal AuthUser user,
            @PathVariable UUID id,
            @PathVariable UUID versionId
    ) {
        return documentService.restoreVersion(
                id,
                versionId,
                user.id()
        );
    }

    private ResponseEntity<InputStreamResource> stream(
            Document doc,
            com.zenstore.storage.CloudinaryStorageService.OpenedAsset asset,
            boolean download
    ) {
        boolean inline =
                !download &&
                fileTypes.isInlineViewable(doc.getMimeType());

        String mime =
                doc.getMimeType().startsWith("text/")
                        ? doc.getMimeType() + ";charset=UTF-8"
                        : doc.getMimeType();

        ContentDisposition disposition = ContentDisposition
                .builder(inline ? "inline" : "attachment")
                .filename(doc.getName(), StandardCharsets.UTF_8)
                .build();

        ResponseEntity.BodyBuilder response = ResponseEntity
                .ok()
                .contentType(MediaType.parseMediaType(mime))
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        disposition.toString()
                )
                .header(
                        HttpHeaders.CACHE_CONTROL,
                        "private, no-store"
                );

        if (asset.contentLength() >= 0) {
            response.contentLength(asset.contentLength());
        }

        return response.body(
                new InputStreamResource(asset.stream())
        );
    }
}