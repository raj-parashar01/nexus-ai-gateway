import time
import asyncio
import random
from fastapi import APIRouter, Depends, HTTPException, Header, Response, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db, AsyncSessionLocal
from app.models import APIKey, UsageLog
from app.schemas import ChatCompletionRequest
from app.auth import hash_api_key
from app.rate_limiter import check_rate_limit

router = APIRouter(prefix="/v1", tags=["AI Gateway"])

async def log_usage_background(
    api_key_id,
    endpoint: str,
    model: str,
    prompt_tokens: int,
    completion_tokens: int,
    latency_ms: float,
    status_code: int
):
    """Non-blocking background task to store request telemetry in PostgreSQL"""
    async with AsyncSessionLocal() as session:
        log = UsageLog(
            api_key_id=api_key_id,
            endpoint=endpoint,
            model=model,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            total_tokens=prompt_tokens + completion_tokens,
            latency_ms=round(latency_ms, 2),
            status_code=status_code
        )
        session.add(log)
        await session.commit()

@router.post("/chat/completions")
async def chat_completions(
    payload: ChatCompletionRequest,
    response: Response,
    background_tasks: BackgroundTasks,
    authorization: str = Header(None),
    db: AsyncSession = Depends(get_db)
):
    start_time = time.perf_counter()

    # 1. Extract & Validate Bearer API Key
    if not authorization or not authorization.startswith("Bearer nx_live_"):
        raise HTTPException(status_code=401, detail="Missing or malformed NexusAI API Key")

    raw_key = authorization.replace("Bearer ", "").strip()
    key_hash = hash_api_key(raw_key)

    result = await db.execute(select(APIKey).where(APIKey.key_hash == key_hash))
    api_key = result.scalar_one_or_none()

    if not api_key or not api_key.is_active:
        raise HTTPException(status_code=401, detail="Invalid or revoked API Key")

    # 2. Sliding-Window Rate Limit Check (Redis)
    allowed, remaining = await check_rate_limit(str(api_key.id), api_key.rate_limit_rpm)
    response.headers["X-RateLimit-Limit"] = str(api_key.rate_limit_rpm)
    response.headers["X-RateLimit-Remaining"] = str(remaining)

    if not allowed:
        latency_ms = (time.perf_counter() - start_time) * 1000
        background_tasks.add_task(
            log_usage_background,
            api_key.id, "/v1/chat/completions", payload.model, 0, 0, latency_ms, 429
        )
        raise HTTPException(
            status_code=429,
            detail=f"Rate limit exceeded ({api_key.rate_limit_rpm} req/min). Try again shortly.",
            headers={"Retry-After": "10", "X-RateLimit-Remaining": "0"}
        )

    # 3. Simulated Upstream LLM Inference (Fast async execution)
    user_prompt = payload.messages[-1].content if payload.messages else ""
    prompt_tokens = max(5, int(len(user_prompt.split()) * 1.3))
    
    # Realistic slight inference delay (40ms - 120ms)
    await asyncio.sleep(random.uniform(0.04, 0.12))
    
    ai_reply = (
        f"[NexusAI Gateway • {payload.model}] Processed prompt: '{user_prompt[:80]}'. "
        f"Routed via low-latency edge node with sliding-window protection active."
    )
    completion_tokens = int(len(ai_reply.split()) * 1.3)
    latency_ms = (time.perf_counter() - start_time) * 1000

    # 4. Log Telemetry in Background (Zero added latency to client)
    background_tasks.add_task(
        log_usage_background,
        api_key.id,
        "/v1/chat/completions",
        payload.model,
        prompt_tokens,
        completion_tokens,
        latency_ms,
        200
    )

    return {
        "id": f"chatcmpl-{int(time.time())}",
        "object": "chat.completion",
        "model": payload.model,
        "choices": [
            {
                "index": 0,
                "message": {"role": "assistant", "content": ai_reply},
                "finish_reason": "stop"
            }
        ],
        "usage": {
            "prompt_tokens": prompt_tokens,
            "completion_tokens": completion_tokens,
            "total_tokens": prompt_tokens + completion_tokens
        },
        "nexus_telemetry": {
            "latency_ms": round(latency_ms, 2),
            "rate_limit_remaining": remaining
        }
    }