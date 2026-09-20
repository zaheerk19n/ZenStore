package com.zenstore.dto;

import com.zenstore.entity.Document;
import com.zenstore.enums.DocumentRole;
import com.zenstore.enums.DocumentStatus;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** myRole tells the frontend which buttons to show (OWNER, EDITOR or VIEWER). */
public record DocumentResponse(
        UUID id,
        String name,
        String mimeType,
        long sizeBytes,
        String category,
        DocumentStatus status,
        List<String> keywords,
        DocumentRole myRole,
        UUID ownerId,
        Instant createdAt,
        Instant updatedAt
) {
    public static DocumentResponse from(Document d, DocumentRole myRole, List<String> keywords) {
        return new DocumentResponse(d.getId(), d.getName(), d.getMimeType(), d.getSizeBytes(),
                d.getCategory(), d.getStatus(), keywords, myRole, d.getOwnerId(),
                d.getCreatedAt(), d.getUpdatedAt());
    }
}
