package com.zenstore.dto;

import com.zenstore.entity.DocumentVersion;

import java.time.Instant;
import java.util.UUID;

public record VersionResponse(UUID id, int versionNo, long sizeBytes, Instant archivedAt, UUID archivedBy) {
    public static VersionResponse from(DocumentVersion v) {
        return new VersionResponse(v.getId(), v.getVersionNo(), v.getSizeBytes(), v.getCreatedAt(), v.getArchivedBy());
    }
}
