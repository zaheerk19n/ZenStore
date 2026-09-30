package com.zenstore.service;

import com.zenstore.common.ApiException;
import com.zenstore.dto.AuthResponse;
import com.zenstore.dto.AuthResult;
import com.zenstore.dto.LoginRequest;
import com.zenstore.dto.RegisterRequest;
import com.zenstore.entity.RefreshToken;
import com.zenstore.repository.RefreshTokenRepository;
import com.zenstore.entity.User;
import com.zenstore.repository.UserRepository;
import com.zenstore.dto.UserResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class AuthService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final long refreshTokenDays;

    public AuthService(UserRepository userRepository,
                       RefreshTokenRepository refreshTokenRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       @Value("${app.jwt.refresh-token-days}") long refreshTokenDays) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.refreshTokenDays = refreshTokenDays;
    }

    public long refreshTokenTtlSeconds() {
        return refreshTokenDays * 24 * 60 * 60;
    }

    public static final long MAX_USERS_CAP = 25;

    @Transactional
    public AuthResult register(RegisterRequest req) {
        String email = normalize(req.email());
        if (userRepository.existsByEmail(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        if (userRepository.count() >= MAX_USERS_CAP) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Platform registration limit reached (maximum 25 users). Free slots will open if an existing user deletes their account.");
        }
        User user = new User();
        user.setName(req.name().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        userRepository.save(user);
        return issueTokens(user);
    }

    @Transactional
    public AuthResult login(LoginRequest req) {
        User user = userRepository.findByEmail(normalize(req.email()))
                .filter(u -> passwordEncoder.matches(req.password(), u.getPasswordHash()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        return issueTokens(user);
    }

    /** Rotates the refresh token: the old one is revoked and a new one issued. */
    @Transactional(noRollbackFor = ApiException.class) // keep the "revoke all" on reuse detection
    public AuthResult refresh(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Missing refresh token");
        }
        RefreshToken stored = refreshTokenRepository.findByTokenHashWithUser(hash(rawToken))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid refresh token"));

        if (stored.isRevoked()) {
            // A revoked token being presented again suggests theft: kill every session for this user.
            refreshTokenRepository.revokeAllForUser(stored.getUser().getId());
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Refresh token reuse detected");
        }
        if (stored.getExpiresAt().isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Refresh token expired");
        }

        stored.setRevoked(true);
        return issueTokens(stored.getUser());
    }

    @Transactional
    public void logout(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) return;
        refreshTokenRepository.findByTokenHashWithUser(hash(rawToken)).ifPresent(t -> t.setRevoked(true));
    }

    // ---------- helpers ----------

    private AuthResult issueTokens(User user) {
        String access = jwtService.generateAccessToken(user);

        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        String rawRefresh = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        RefreshToken rt = new RefreshToken();
        rt.setUser(user);
        rt.setTokenHash(hash(rawRefresh));
        rt.setExpiresAt(Instant.now().plus(refreshTokenDays, ChronoUnit.DAYS));
        refreshTokenRepository.save(rt);

        AuthResponse body = new AuthResponse(access, jwtService.accessTokenTtlSeconds(), UserResponse.from(user));
        return new AuthResult(body, rawRefresh);
    }

    private static String normalize(String email) {
        return email.trim().toLowerCase();
    }

    private static String hash(String token) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
