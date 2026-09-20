package com.zenstore.dto;

import com.zenstore.enums.DocumentStatus;
import com.zenstore.entity.Document;

import java.time.Instant;
import java.util.UUID;

public record DocumentResponse(
        UUID id,
        String name,
        String mimeType,
        long sizeBytes,
        String category,
        DocumentStatus status,
        UUID ownerId,
        Instant createdAt,
        Instant updatedAt
) {
    public static DocumentResponse from(Document d) {
        return new DocumentResponse(d.getId(), d.getName(), d.getMimeType(), d.getSizeBytes(),
                d.getCategory(), d.getStatus(), d.getOwnerId(), d.getCreatedAt(), d.getUpdatedAt());
    }
}
