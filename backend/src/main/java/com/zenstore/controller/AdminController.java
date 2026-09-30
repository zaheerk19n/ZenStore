package com.zenstore.controller;

import com.zenstore.dto.AdminStorageStatsResponse;
import com.zenstore.dto.AuthUser;
import com.zenstore.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserService userService;

    @GetMapping("/storage-stats")
    @PreAuthorize("hasRole('ADMIN')")
    public AdminStorageStatsResponse getStorageStats(
            @AuthenticationPrincipal AuthUser principal
    ) {
        return userService.getAdminStorageStats(principal.id());
    }
}