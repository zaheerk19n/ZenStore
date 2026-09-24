package com.zenstore.ratelimit;

import java.time.Clock;
import java.time.Duration;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory fixed-window limiter. Simple and dependency-free. State is per instance, so with several
 * backend instances each enforces its own limit; move to Redis or a gateway if you scale out.
 * A fixed window allows a short burst of up to twice the limit across a window boundary.
 */
public class FixedWindowRateLimiter {

    public record Decision(boolean allowed, long retryAfterSeconds) {
    }

    private record Window(long startMillis, long lengthMillis, int count) {
        boolean expired(long now) {
            return now - startMillis >= lengthMillis;
        }
    }

    private static final int EVICTION_THRESHOLD = 10_000;

    private final ConcurrentHashMap<String, Window> windows = new ConcurrentHashMap<>();
    private final Clock clock;

    public FixedWindowRateLimiter(Clock clock) {
        this.clock = clock;
    }

    public Decision tryAcquire(String key, int limit, Duration window) {
        long now = clock.millis();
        long lengthMillis = window.toMillis();
        Decision[] outcome = new Decision[1];

        windows.compute(key, (k, current) -> {
            if (current == null || current.expired(now)) {
                outcome[0] = new Decision(true, 0);
                return new Window(now, lengthMillis, 1);
            }
            if (current.count() >= limit) {
                long retryAfterMillis = current.startMillis() + current.lengthMillis() - now;
                outcome[0] = new Decision(false, Math.max(1, (retryAfterMillis + 999) / 1000));
                return current;
            }
            outcome[0] = new Decision(true, 0);
            return new Window(current.startMillis(), current.lengthMillis(), current.count() + 1);
        });

        if (windows.size() > EVICTION_THRESHOLD) {
            windows.entrySet().removeIf(e -> e.getValue().expired(now));
        }
        return outcome[0];
    }
}
