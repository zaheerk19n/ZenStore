package com.zenstore.dto;

import com.zenstore.entity.DocumentPermission;
import com.zenstore.enums.DocumentRole;
import com.zenstore.entity.User;

import java.time.Instant;
import java.util.UUID;

public record ShareResponse(UUID userId, String email, String name, DocumentRole role, Instant sharedAt) {
    public static ShareResponse of(DocumentPermission p, User u) {
        return new ShareResponse(u.getId(), u.getEmail(), u.getName(), p.getRole(), p.getCreatedAt());
    }
}
