package com.zenstore.dto;

import com.zenstore.enums.DocumentRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ShareRequest(
        @NotBlank(message = "Email is required")
        @Email(message = "Email is not valid")
        String email,

        @NotNull(message = "Role is required (VIEWER or EDITOR)")
        DocumentRole role
) {
}
