"""Tiny in-process rate limiter (per client IP). Good enough for a single instance.

For multiple instances, put a CDN/WAF rate limit (e.g. Cloudflare) in front instead.
"""
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request, status


class RateLimiter:
    def __init__(self, limit: int, window_seconds: int):
        self.limit = limit
        self.window = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def __call__(self, request: Request) -> None:
        key = request.client.host if request.client else "unknown"
        now = time.monotonic()
        hits = self._hits[key]
        while hits and now - hits[0] > self.window:
            hits.popleft()
        if len(hits) >= self.limit:
            raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Too many requests, slow down")
        hits.append(now)
        if len(self._hits) > 50_000:  # crude memory cap
            self._hits.clear()


guess_limiter = RateLimiter(limit=60, window_seconds=60)
signup_limiter = RateLimiter(limit=10, window_seconds=60)
admin_limiter = RateLimiter(limit=30, window_seconds=60)
