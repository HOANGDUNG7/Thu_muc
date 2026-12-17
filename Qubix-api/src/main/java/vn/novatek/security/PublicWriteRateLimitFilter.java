package vn.novatek.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Giới hạn tần suất theo IP (cửa sổ 60 giây) cho các API ghi công khai để chống spam đăng ký,
 * vét cạn tài khoản, ngập bảng password_reset_tokens và DoS qua /api/cart/validate.
 */
@Component
@RequiredArgsConstructor
public class PublicWriteRateLimitFilter extends OncePerRequestFilter {

    private static final long WINDOW_MS = 60_000L;
    private static final int MAX_BUCKETS = 2_000;

    private static final class WindowCounter {
        volatile long windowStartMs;
        final AtomicInteger count = new AtomicInteger(0);

        WindowCounter(long now) {
            this.windowStartMs = now;
        }
    }

    private final ConcurrentHashMap<String, WindowCounter> buckets = new ConcurrentHashMap<>();
    private final SecurityErrors errors;

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        if ("POST".equalsIgnoreCase(req.getMethod())) {
            String uri = req.getRequestURI();
            int limit = limitFor(uri);
            if (limit > 0 && !allow(clientIp(req) + ":" + uri, limit)) {
                res.setHeader("Retry-After", "60");
                errors.write(res, HttpStatus.TOO_MANY_REQUESTS, "RATE_LIMITED",
                        "Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.");
                return;
            }
        }
        chain.doFilter(req, res);
    }

    private static int limitFor(String uri) {
        if (uri == null) return 0;
        return switch (uri) {
            case "/api/auth/register", "/api/auth/forgot-password" -> 10;
            case "/api/auth/login", "/api/auth/reset-password" -> 25;
            case "/api/cart/validate" -> 120;
            default -> 0;
        };
    }

    private boolean allow(String key, int maxPerWindow) {
        long now = System.currentTimeMillis();
        if (buckets.size() > MAX_BUCKETS) {
            buckets.entrySet().removeIf(e -> now - e.getValue().windowStartMs > WINDOW_MS);
        }
        WindowCounter counter = buckets.computeIfAbsent(key, k -> new WindowCounter(now));
        synchronized (counter) {
            if (now - counter.windowStartMs > WINDOW_MS) {
                counter.windowStartMs = now;
                counter.count.set(1);
                return true;
            }
            return counter.count.incrementAndGet() <= maxPerWindow;
        }
    }

    private static String clientIp(HttpServletRequest req) {
        String xff = req.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            int comma = xff.indexOf(',');
            return (comma > 0 ? xff.substring(0, comma) : xff).trim();
        }
        String realIp = req.getHeader("X-Real-IP");
        if (realIp != null && !realIp.isBlank()) {
            return realIp.trim();
        }
        return req.getRemoteAddr() == null ? "unknown" : req.getRemoteAddr();
    }
}
