package com.zenstore.service;

import com.zenstore.common.ApiException;
import com.zenstore.dto.NotificationResponse;
import com.zenstore.entity.Notification;
import com.zenstore.enums.NotificationType;
import com.zenstore.repository.NotificationRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class NotificationService {

    private final NotificationRepository notifications;

    public NotificationService(NotificationRepository notifications) {
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> list(UUID userId, int page, int size) {
        PageRequest pageable = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "createdAt")
        );

        return notifications
                .findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .getContent()
                .stream()
                .map(NotificationResponse::from)
                .toList();
    }

    @Transactional
    public NotificationResponse markAsRead(UUID userId, UUID notificationId) {

        Notification notification = notifications.findById(notificationId)
                .orElseThrow(() ->
                        new ApiException(
                                HttpStatus.NOT_FOUND,
                                "Notification not found"
                        )
                );

        if (!notification.getUserId().equals(userId)) {
            throw new ApiException(
                    HttpStatus.NOT_FOUND,
                    "Notification not found"
            );
        }

        notification.setRead(true);

        return NotificationResponse.from(
                notifications.save(notification)
        );
    }

    @Transactional
    public void markAllAsRead(UUID userId) {
        notifications
                .findByUserIdOrderByCreatedAtDesc(
                        userId,
                        PageRequest.of(0, 1000)
                )
                .getContent()
                .forEach(notification -> notification.setRead(true));
    }

    @Transactional
    public void create(
            UUID userId,
            NotificationType type,
            String title,
            String message,
            UUID documentId
    ) {
        Notification notification = new Notification();

        notification.setUserId(userId);
        notification.setType(type);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setDocumentId(documentId);

        notifications.save(notification);
    }
}