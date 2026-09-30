package com.zenstore.dto;

public record UserStorageStatsResponse(
    long usedBytes,
    long quotaBytes,
    double usagePercentage,
    long fileCount
) {}
