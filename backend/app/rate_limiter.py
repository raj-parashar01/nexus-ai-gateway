import time
import uuid
import ssl
import redis.asyncio as redis
from app.config import settings

# Upstash TLS (rediss://) compatibility ke saath Redis client
redis_kwargs = {"decode_responses": True}
if settings.REDIS_URL.startswith("rediss://"):
    redis_kwargs["ssl_cert_reqs"] = None

redis_client = redis.from_url(settings.REDIS_URL, **redis_kwargs)

async def check_rate_limit(key_id: str, limit_rpm: int, window_seconds: int = 60) -> tuple[bool, int]:
    """
    Sliding-window rate limiter using Redis Sorted Sets (ZSET).
    Returns: (is_allowed: bool, remaining_requests: int)
    """
    now = time.time()
    window_start = now - window_seconds
    redis_key = f"rate_limit:{key_id}"

    async with redis_client.pipeline(transaction=True) as pipe:
        pipe.zremrangebyscore(redis_key, 0, window_start)
        pipe.zcard(redis_key)
        member = f"{now}:{uuid.uuid4()}"
        pipe.zadd(redis_key, {member: now})
        pipe.expire(redis_key, window_seconds + 5)
        results = await pipe.execute()

    current_count = results[1]

    if current_count >= limit_rpm:
        await redis_client.zrem(redis_key, member)
        return False, 0

    remaining = max(0, limit_rpm - (current_count + 1))
    return True, remaining