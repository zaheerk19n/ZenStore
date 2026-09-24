package com.zenstore.dto;

import com.zenstore.entity.Folder;

import java.time.Instant;
import java.util.UUID;

public record FolderResponse(UUID id, String name, UUID parentId, Instant createdAt, Instant updatedAt) {
    public static FolderResponse from(Folder f) {
        return new FolderResponse(f.getId(), f.getName(), f.getParentId(), f.getCreatedAt(), f.getUpdatedAt());
    }
}
