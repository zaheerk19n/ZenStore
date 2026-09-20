package com.zenstore.dto;

/** Body for the client plus the raw refresh token for the controller to put in a cookie. */
public record AuthResult(AuthResponse body, String refreshToken) {
}
