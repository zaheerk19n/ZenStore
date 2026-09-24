package com.zenstore.ratelimit;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.zenstore.common.ApiError;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Clock;
import java.time.Duration;
import java.util.Map;

/**
 * Throttles the unauthenticated auth endpoints per client IP to slow down password guessing and
 * account spam. Runs after the Spring Security chain, so CORS headers are already on the 429 response.
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private record Rule(String name, int limit, Duration window) {
    }

    private final boolean enabled;
    private final Map<String, Rule> rulesByPath;
    private final FixedWindowRateLimiter limiter = new FixedWindowRateLimiter(Clock.systemUTC());
    private final ObjectMapper objectMapper;

    public RateLimitFilter(@Value("${app.rate-limit.enabled}") boolean enabled,
                           @Value("${app.rate-limit.login-per-minute}") int loginPerMinute,
                           @Value("${app.rate-limit.register-per-hour}") int registerPerHour,
                           @Value("${app.rate-limit.refresh-per-minute}") int refreshPerMinute,
                           ObjectMapper objectMapper) {
        this.enabled = enabled;
        this.objectMapper = objectMapper;
        this.rulesByPath = Map.of(
                "/api/auth/login", new Rule("login", loginPerMinute, Duration.ofMinutes(1)),
                "/api/auth/register", new Rule("register", registerPerHour, Duration.ofHours(1)),
                "/api/auth/refresh", new Rule("refresh", refreshPerMinute, Duration.ofMinutes(1)));
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !enabled
                || !"POST".equals(request.getMethod())
                || !rulesByPath.containsKey(request.getRequestURI());
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        Rule rule = rulesByPath.get(request.getRequestURI());
        FixedWindowRateLimiter.Decision decision =
                limiter.tryAcquire(rule.name() + ":" + request.getRemoteAddr(), rule.limit(), rule.window());

        if (decision.allowed()) {
            chain.doFilter(request, response);
            return;
        }

        response.setStatus(429);
        response.setHeader("Retry-After", String.valueOf(decision.retryAfterSeconds()));
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        objectMapper.writeValue(response.getOutputStream(),
                ApiError.of(429, "Too many requests. Try again in " + decision.retryAfterSeconds() + " seconds."));
    }
}
