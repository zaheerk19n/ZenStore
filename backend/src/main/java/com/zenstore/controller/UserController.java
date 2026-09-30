package com.zenstore.controller;

import com.zenstore.common.ApiException;
import com.zenstore.dto.AuthUser;
import com.zenstore.dto.UserResponse;
import com.zenstore.dto.UserStorageStatsResponse;
import com.zenstore.repository.UserRepository;
import com.zenstore.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final UserService userService;

    @GetMapping("/me")
    public UserResponse me(@AuthenticationPrincipal AuthUser principal) {
        return userRepository.findById(principal.id())
                .map(UserResponse::from)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
    }

    @GetMapping("/me/storage")
    public UserStorageStatsResponse getMyStorageStats(@AuthenticationPrincipal AuthUser principal) {
        return userService.getUserStorageStats(principal.id());
    }

    @DeleteMapping("/me")
    public ResponseEntity<Void> deleteMyAccount(@AuthenticationPrincipal AuthUser principal) {
        userService.deleteAccount(principal.id());
        return ResponseEntity.noContent().build();
    }
}
