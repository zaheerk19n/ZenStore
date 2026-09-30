package com.zenstore.dto;

import com.zenstore.entity.Notification;
import com.zenstore.enums.NotificationType;

import java.time.Instant;
import java.util.UUID;

public record NotificationResponse(
        UUID id,
        NotificationType type,
        UUID actorUserId,
        String actorName,
        String actorEmail,
        String title,
        String message,
        boolean isRead,
        Instant createdAt,
        UUID documentId
) {

    public static NotificationResponse from(
            Notification notification,
            String actorName,
            String actorEmail
    ) {
        return new NotificationResponse(
                notification.getId(),
                notification.getType(),
                notification.getActorUserId(),
                actorName,
                actorEmail,
                notification.getTitle(),
                notification.getMessage(),
                notification.isRead(),
                notification.getCreatedAt(),
                notification.getDocumentId()
        );
    }
}