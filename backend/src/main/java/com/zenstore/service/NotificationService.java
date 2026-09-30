package com.zenstore.service;

import com.zenstore.common.ApiException;
import com.zenstore.dto.NotificationResponse;
import com.zenstore.entity.Notification;
import com.zenstore.entity.User;
import com.zenstore.enums.NotificationType;
import com.zenstore.repository.NotificationRepository;
import com.zenstore.repository.UserRepository;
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
    private final UserRepository users;

    public NotificationService(
            NotificationRepository notifications,
            UserRepository users
    ) {
        this.notifications = notifications;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> list(
            UUID userId,
            int page,
            int size
    ) {
        PageRequest pageable = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), 100),
                Sort.by(
                        Sort.Direction.DESC,
                        "createdAt"
                )
        );

        return notifications
                .findByUserIdOrderByCreatedAtDesc(
                        userId,
                        pageable
                )
                .getContent()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public NotificationResponse markAsRead(
            UUID userId,
            UUID notificationId
    ) {
        Notification notification =
                notifications.findById(notificationId)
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

        return toResponse(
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
                .forEach(notification ->
                        notification.setRead(true)
                );
    }

    @Transactional
    public void create(
            UUID userId,
            UUID actorUserId,
            NotificationType type,
            String title,
            String message,
            UUID documentId
    ) {
        Notification notification = new Notification();

        notification.setUserId(userId);
        notification.setActorUserId(actorUserId);
        notification.setType(type);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setDocumentId(documentId);

        notifications.save(notification);
    }

    private NotificationResponse toResponse(
            Notification notification
    ) {
        String actorName = null;
        String actorEmail = null;

        UUID actorUserId =
                notification.getActorUserId();

        if (actorUserId != null) {
            User actor =
                    users.findById(actorUserId)
                            .orElse(null);

            if (actor != null) {
                actorName = actor.getName();
                actorEmail = actor.getEmail();
            }
        }

        return NotificationResponse.from(
                notification,
                actorName,
                actorEmail
        );
    }
}