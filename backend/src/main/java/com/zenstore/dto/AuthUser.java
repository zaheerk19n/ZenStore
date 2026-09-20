package com.zenstore.dto;

import java.util.UUID;

/** The authenticated principal placed in the SecurityContext from a valid access token. */
public record AuthUser(UUID id, String email) {
}
