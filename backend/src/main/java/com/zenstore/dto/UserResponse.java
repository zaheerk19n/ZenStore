package com.zenstore.dto;

import com.zenstore.entity.User;
import com.zenstore.enums.Role;

import java.util.UUID;

public record UserResponse(UUID id, String email, String name, Role role) {
    public static UserResponse from(User u) {
        return new UserResponse(u.getId(), u.getEmail(), u.getName(), u.getRole());
    }
}
