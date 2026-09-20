package com.zenstore.controller;

import com.zenstore.common.PageResponse;
import com.zenstore.dto.ShareRequest;
import com.zenstore.dto.ShareResponse;
import com.zenstore.dto.SharedDocumentResponse;
import com.zenstore.dto.UpdateShareRequest;
import com.zenstore.dto.AuthUser;
import com.zenstore.service.ShareService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/documents")
public class ShareController {

    private final ShareService shareService;

    public ShareController(ShareService shareService) {
        this.shareService = shareService;
    }

    @GetMapping("/shared-with-me")
    public PageResponse<SharedDocumentResponse> sharedWithMe(@AuthenticationPrincipal AuthUser user,
                                                             @RequestParam(defaultValue = "0") int page,
                                                             @RequestParam(defaultValue = "20") int size) {
        return shareService.sharedWithMe(user.id(), page, size);
    }

    @GetMapping("/{id}/shares")
    public List<ShareResponse> list(@AuthenticationPrincipal AuthUser user, @PathVariable UUID id) {
        return shareService.list(user.id(), id);
    }

    @PostMapping("/{id}/shares")
    public ShareResponse share(@AuthenticationPrincipal AuthUser user,
                               @PathVariable UUID id,
                               @Valid @RequestBody ShareRequest req) {
        return shareService.share(user.id(), id, req.email(), req.role());
    }

    @PatchMapping("/{id}/shares/{userId}")
    public ShareResponse updateRole(@AuthenticationPrincipal AuthUser user,
                                    @PathVariable UUID id,
                                    @PathVariable UUID userId,
                                    @Valid @RequestBody UpdateShareRequest req) {
        return shareService.updateRole(user.id(), id, userId, req.role());
    }

    /** Owner removes a person, or a person removes themselves. */
    @DeleteMapping("/{id}/shares/{userId}")
    public ResponseEntity<Void> revoke(@AuthenticationPrincipal AuthUser user,
                                       @PathVariable UUID id,
                                       @PathVariable UUID userId) {
        shareService.revoke(user.id(), id, userId);
        return ResponseEntity.noContent().build();
    }
}
