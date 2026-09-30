package com.zenstore.dto;

import java.util.List;

public record AdminStorageStatsResponse(
    long platformQuotaBytes,
    long totalUsedBytes,
    long freeAvailableBytes,
    double platformUsagePercentage,
    long totalRegisteredUsers,
    long maxUsersCap,
    long freeUserSlots,
    List<UserStorageDetail> users
) {}
