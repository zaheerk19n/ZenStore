package com.zenstore.controller;

import com.zenstore.dto.CreateFolderRequest;
import com.zenstore.dto.FolderResponse;
import com.zenstore.service.FolderService;
import com.zenstore.dto.MoveFolderRequest;
import com.zenstore.dto.RenameFolderRequest;
import com.zenstore.dto.AuthUser;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/folders")
public class FolderController {

    private final FolderService folderService;

    public FolderController(FolderService folderService) {
        this.folderService = folderService;
    }

    @PostMapping
    public ResponseEntity<FolderResponse> create(@AuthenticationPrincipal AuthUser user,
                                                 @Valid @RequestBody CreateFolderRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(folderService.create(user.id(), req.name(), req.parentId()));
    }

    /** Subfolders of parentId, or the top-level folders when it is omitted. */
    @GetMapping
    public List<FolderResponse> list(@AuthenticationPrincipal AuthUser user,
                                     @RequestParam(required = false) UUID parentId) {
        return folderService.list(user.id(), parentId);
    }

    /** Breadcrumb trail from the top-level folder down to this one. */
    @GetMapping("/{id}/path")
    public List<FolderResponse> path(@AuthenticationPrincipal AuthUser user, @PathVariable UUID id) {
        return folderService.path(user.id(), id);
    }

    @PatchMapping("/{id}")
    public FolderResponse rename(@AuthenticationPrincipal AuthUser user,
                                 @PathVariable UUID id,
                                 @Valid @RequestBody RenameFolderRequest req) {
        return folderService.rename(user.id(), id, req.name());
    }

    @PostMapping("/{id}/move")
    public FolderResponse move(@AuthenticationPrincipal AuthUser user,
                               @PathVariable UUID id,
                               @RequestBody MoveFolderRequest req) {
        return folderService.move(user.id(), id, req.parentId());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal AuthUser user, @PathVariable UUID id) {
        folderService.delete(user.id(), id);
        return ResponseEntity.noContent().build();
    }
}
