package com.zenstore.dto;

import com.zenstore.enums.Role;
import java.util.UUID;

public record UserStorageDetail(
    UUID id,
    String name,
    String email,
    Role role,
    long usedBytes,
    long fileCount,
    double usagePercentage
) {}
