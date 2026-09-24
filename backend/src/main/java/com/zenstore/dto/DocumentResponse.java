package com.zenstore.dto;

import com.zenstore.entity.Document;
import com.zenstore.enums.DocumentRole;
import com.zenstore.enums.DocumentStatus;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** myAccess tells the frontend which buttons to show (OWNER, EDITOR or VIEWER). */
public record DocumentResponse(
        UUID id,
        String name,
        String mimeType,
        long sizeBytes,
        String category,
        DocumentStatus status,
        List<String> keywords,
        UUID ownerId,
        /** Only set for the owner. A folder belongs to its owner and is not visible to people it is shared with. */
        UUID folderId,
        DocumentRole myAccess,
        Instant createdAt,
        Instant updatedAt
) {
    public static DocumentResponse from(
            Document d,
            DocumentRole myAccess,
            List<String> keywords
    ) {
        return new DocumentResponse(
                d.getId(),
                d.getName(),
                d.getMimeType(),
                d.getSizeBytes(),
                d.getCategory(),
                d.getStatus(),
                keywords,
                d.getOwnerId(),
                myAccess == DocumentRole.OWNER ? d.getFolderId() : null,
                myAccess,
                d.getCreatedAt(),
                d.getUpdatedAt()
        );
    }
}
