import time
from collections import defaultdict, deque
from typing import Deque, Dict, Tuple


class LoginRateLimiter:
    """
    Simple in-memory per-IP rate limiter and failed-attempt lockout guard.
    - Rate limits burst requests per IP within a 60-second sliding window.
    - Locks out an IP for 10 minutes (600 seconds) after 5 consecutive failures.
    """

    def __init__(
        self,
        max_failures: int = 5,
        lockout_seconds: int = 600,
        rate_window_seconds: int = 60,
        max_requests_per_window: int = 30,
    ) -> None:
        self.max_failures = max_failures
        self.lockout_seconds = lockout_seconds
        self.rate_window_seconds = rate_window_seconds
        self.max_requests_per_window = max_requests_per_window

        self._failures: Dict[str, int] = defaultdict(int)
        self._locked_until: Dict[str, float] = {}
        self._request_timestamps: Dict[str, Deque[float]] = defaultdict(deque)

    def check_ip_allowed(self, ip: str, now: float | None = None) -> Tuple[bool, int, str]:
        """
        Checks whether an IP is currently locked out or exceeding rate limits.
        Returns (allowed, retry_after_seconds, reason).
        """
        current_time = now if now is not None else time.time()

        # 1. Check lockout expiry
        locked_until = self._locked_until.get(ip)
        if locked_until is not None:
            if current_time < locked_until:
                retry_after = max(1, int(locked_until - current_time))
                return False, retry_after, "Too many failed login attempts. IP locked out for 10 minutes."
            # Lockout expired; clear lockout state
            self._locked_until.pop(ip, None)
            self._failures.pop(ip, None)

        # 2. Sliding-window rate limit per IP
        timestamps = self._request_timestamps[ip]
        cutoff = current_time - self.rate_window_seconds
        while timestamps and timestamps[0] < cutoff:
            timestamps.popleft()

        if len(timestamps) >= self.max_requests_per_window:
            retry_after = max(1, int(self.rate_window_seconds - (current_time - timestamps[0])))
            return False, retry_after, "Rate limit exceeded for login attempts from this IP."

        timestamps.append(current_time)
        return True, 0, ""

    def record_failure(self, ip: str, now: float | None = None) -> int:
        """Increments failure count and engages 10-minute lockout on 5th failure."""
        current_time = now if now is not None else time.time()
        self._failures[ip] += 1
        count = self._failures[ip]
        if count >= self.max_failures:
            self._locked_until[ip] = current_time + self.lockout_seconds
        return count

    def record_success(self, ip: str) -> None:
        """Clears consecutive failure counters and lockout state upon successful login."""
        self._failures.pop(ip, None)
        self._locked_until.pop(ip, None)

    def reset(self) -> None:
        """Resets all limiter state (used between tests)."""
        self._failures.clear()
        self._locked_until.clear()
        self._request_timestamps.clear()


login_rate_limiter = LoginRateLimiter()
