package com.zenstore.controller;

import com.zenstore.dto.NotificationResponse;
import com.zenstore.dto.AuthUser;
import com.zenstore.service.NotificationService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public List<NotificationResponse> list(
            @AuthenticationPrincipal AuthUser user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size
    ) {
        return notificationService.list(user.id(), page, size);
    }

    @PatchMapping("/{id}/read")
    public NotificationResponse markAsRead(
            @AuthenticationPrincipal AuthUser user,
            @PathVariable UUID id
    ) {
        return notificationService.markAsRead(user.id(), id);
    }

    @PostMapping("/read-all")
    public void markAllAsRead(
            @AuthenticationPrincipal AuthUser user
    ) {
        notificationService.markAllAsRead(user.id());
    }
}