package com.zenstore.service;

import com.zenstore.common.ApiException;
import com.zenstore.dto.AdminStorageStatsResponse;
import com.zenstore.dto.UserStorageDetail;
import com.zenstore.dto.UserStorageStatsResponse;
import com.zenstore.entity.Document;
import com.zenstore.entity.DocumentVersion;
import com.zenstore.entity.User;
import com.zenstore.enums.Role;
import com.zenstore.repository.*;
import com.zenstore.storage.CloudinaryStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    public static final long USER_QUOTA_BYTES = 1_073_741_824L; // 1 GB
    public static final long PLATFORM_QUOTA_BYTES = 26_843_545_600L; // 25 GB
    public static final long MAX_USERS_CAP = 25;

    private final UserRepository userRepository;
    private final DocumentRepository documentRepository;
    private final DocumentVersionRepository versionRepository;
    private final DocumentPermissionRepository permissionRepository;
    private final DocumentKeywordRepository keywordRepository;
    private final FolderRepository folderRepository;
    private final NotificationRepository notificationRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final CloudinaryStorageService cloudinaryStorageService;

    @Transactional(readOnly = true)
    public UserStorageStatsResponse getUserStorageStats(UUID userId) {
        long docBytes = documentRepository.sumSizeBytesByOwnerId(userId);
        long verBytes = versionRepository.sumSizeBytesByOwnerId(userId);
        long usedBytes = docBytes + verBytes;
        double pct = Math.min(100.0, (usedBytes * 100.0) / USER_QUOTA_BYTES);
        long fileCount = documentRepository.countByOwnerId(userId);

        return new UserStorageStatsResponse(usedBytes, USER_QUOTA_BYTES, pct, fileCount);
    }

    @Transactional(readOnly = true)
    public AdminStorageStatsResponse getAdminStorageStats(UUID callerId) {
        User caller = userRepository.findById(callerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Caller not found"));

        if (caller.getRole() != Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied. Admin privileges required.");
        }

        long totalDocBytes = documentRepository.sumTotalSizeBytes();
        long totalVerBytes = versionRepository.sumTotalSizeBytes();
        long totalUsedBytes = totalDocBytes + totalVerBytes;
        long freeAvailableBytes = Math.max(0L, PLATFORM_QUOTA_BYTES - totalUsedBytes);
        double platformPct = Math.min(100.0, (totalUsedBytes * 100.0) / PLATFORM_QUOTA_BYTES);

        List<User> allUsers = userRepository.findAll();
        long totalRegisteredUsers = allUsers.size();
        long freeUserSlots = Math.max(0L, MAX_USERS_CAP - totalRegisteredUsers);

        List<UserStorageDetail> userDetails = new ArrayList<>();
        for (User u : allUsers) {
            long uDoc = documentRepository.sumSizeBytesByOwnerId(u.getId());
            long uVer = versionRepository.sumSizeBytesByOwnerId(u.getId());
            long uUsed = uDoc + uVer;
            long uCount = documentRepository.countByOwnerId(u.getId());
            double uPct = Math.min(100.0, (uUsed * 100.0) / USER_QUOTA_BYTES);

            userDetails.add(new UserStorageDetail(
                    u.getId(),
                    u.getName(),
                    u.getEmail(),
                    u.getRole(),
                    uUsed,
                    uCount,
                    uPct
            ));
        }

        return new AdminStorageStatsResponse(
                PLATFORM_QUOTA_BYTES,
                totalUsedBytes,
                freeAvailableBytes,
                platformPct,
                totalRegisteredUsers,
                MAX_USERS_CAP,
                freeUserSlots,
                userDetails
        );
    }

    @Transactional
    public void deleteAccount(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));

        if (user.getRole() == Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Admin accounts cannot be deleted.");
        }

        // 1. Fetch user's documents & delete Cloudinary files
        List<Document> userDocs = documentRepository.findByOwnerId(userId);
        for (Document doc : userDocs) {
            // Delete all versions from Cloudinary
            List<DocumentVersion> versions = versionRepository.findByDocumentIdOrderByVersionNoDesc(doc.getId());
            for (DocumentVersion v : versions) {
                cloudinaryStorageService.deleteQuietly(v.getCloudinaryPublicId(), v.getResourceType());
            }
            // Delete current file from Cloudinary
            cloudinaryStorageService.deleteQuietly(doc.getCloudinaryPublicId(), doc.getResourceType());

            // Cleanup database records for this document
            keywordRepository.deleteByDocumentId(doc.getId());
            permissionRepository.deleteByDocumentId(doc.getId());
            versionRepository.deleteByDocumentId(doc.getId());
            documentRepository.delete(doc);
        }

        // 2. Clean up permissions where this user was granted access
        permissionRepository.deleteByUserId(userId);

        // 3. Delete folders owned by user
        folderRepository.deleteByOwnerId(userId);

        // 4. Delete notifications involving user
        notificationRepository.deleteByUserIdOrActorUserId(userId);

        // 5. Delete refresh tokens
        refreshTokenRepository.deleteByUserId(userId);

        // 6. Delete user entity
        userRepository.delete(user);
    }
}
