package com.zenstore.controller;

import com.zenstore.document.FileTypePolicy;
import com.zenstore.dto.AuthUser;
import com.zenstore.dto.DocumentResponse;
import com.zenstore.dto.DownloadResult;
import com.zenstore.dto.RenameRequest;
import com.zenstore.entity.Document;
import com.zenstore.service.DocumentService;
import jakarta.validation.Valid;
import org.springframework.core.io.InputStreamResource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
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

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DocumentResponse> upload(
            @AuthenticationPrincipal AuthUser user,
            @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(documentService.upload(user.id(), file));
    }

    @GetMapping
    public Page<DocumentResponse> list(
            @AuthenticationPrincipal AuthUser user,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return documentService.list(
                user.id(),
                q,
                PageRequest.of(page, size)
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
     * Re-queues AI categorization.
     * Returns 202: the result appears later on the document.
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

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal AuthUser user,
            @PathVariable UUID id
    ) {
        documentService.delete(id, user.id());
        return ResponseEntity.noContent().build();
    }

    /**
     * Streams the file.
     * Inline for safe previewable types, unless ?download=true.
     */
    @GetMapping("/{id}/content")
    public ResponseEntity<InputStreamResource> content(
            @AuthenticationPrincipal AuthUser user,
            @PathVariable UUID id,
            @RequestParam(defaultValue = "false") boolean download
    ) {
        DownloadResult result = documentService.download(id, user.id());
        Document doc = result.document();

        boolean inline =
                !download && fileTypes.isInlineViewable(doc.getMimeType());

        String mime = doc.getMimeType().startsWith("text/")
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

        if (result.asset().contentLength() >= 0) {
            response.contentLength(result.asset().contentLength());
        }

        return response.body(
                new InputStreamResource(result.asset().stream())
        );
    }
}