package com.zenstore.security;

import com.zenstore.repository.RefreshTokenRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Instant;

@Component
public class RefreshTokenCleanup {

    private static final Logger log = LoggerFactory.getLogger(RefreshTokenCleanup.class);

    private final RefreshTokenRepository refreshTokens;

    public RefreshTokenCleanup(RefreshTokenRepository refreshTokens) {
        this.refreshTokens = refreshTokens;
    }

    @Scheduled(cron = "0 0 3 * * *") // every day at 03:00 server time
    public void purgeExpired() {
        int removed = refreshTokens.deleteExpired(Instant.now());
        if (removed > 0) {
            log.info("Purged {} expired refresh token(s)", removed);
        }
    }
}
