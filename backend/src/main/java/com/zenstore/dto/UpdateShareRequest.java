package com.zenstore.dto;

import com.zenstore.enums.DocumentRole;
import jakarta.validation.constraints.NotNull;

public record UpdateShareRequest(
        @NotNull(message = "Role is required (VIEWER or EDITOR)")
        DocumentRole role
) {
}
