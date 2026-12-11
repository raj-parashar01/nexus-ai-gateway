from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, case
from app.database import get_db
from app.models import User, APIKey, UsageLog
from app.auth import get_current_user

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/summary")
async def get_analytics_summary(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # User ke saare API keys ki IDs nikalo
    keys_res = await db.execute(select(APIKey.id, APIKey.name).where(APIKey.user_id == current_user.id))
    user_keys = keys_res.all()
    key_ids = [k.id for k in user_keys]
    key_name_map = {k.id: k.name for k in user_keys}

    if not key_ids:
        return {
            "kpis": {
                "total_requests": 0,
                "blocked_requests": 0,
                "total_tokens": 0,
                "avg_latency_ms": 0
            },
            "timeline": [],
            "recent_logs": []
        }

    # 1. Aggregate KPIs
    kpi_query = select(
        func.count(UsageLog.id).label("total_requests"),
        func.sum(case((UsageLog.status_code == 429, 1), else_=0)).label("blocked_requests"),
        func.coalesce(func.sum(UsageLog.total_tokens), 0).label("total_tokens"),
        func.coalesce(func.avg(UsageLog.latency_ms), 0).label("avg_latency_ms")
    ).where(UsageLog.api_key_id.in_(key_ids))

    kpi_res = (await db.execute(kpi_query)).one()

    # 2. Time-series data (Last 24 hours grouped by hour)
    since = datetime.now(timezone.utc) - timedelta(hours=24)
    logs_res = await db.execute(
        select(UsageLog)
        .where(UsageLog.api_key_id.in_(key_ids), UsageLog.created_at >= since)
        .order_by(UsageLog.created_at.asc())
    )
    recent_24h_logs = logs_res.scalars().all()

    buckets = {}
    for log in recent_24h_logs:
        hour_label = log.created_at.strftime("%H:00")
        if hour_label not in buckets:
            buckets[hour_label] = {"time": hour_label, "requests": 0, "blocked": 0, "tokens": 0}
        buckets[hour_label]["requests"] += 1
        if log.status_code == 429:
            buckets[hour_label]["blocked"] += 1
        buckets[hour_label]["tokens"] += log.total_tokens

    # 3. Last 15 live request logs
    latest_res = await db.execute(
        select(UsageLog)
        .where(UsageLog.api_key_id.in_(key_ids))
        .order_by(UsageLog.created_at.desc())
        .limit(15)
    )
    latest_logs = [
        {
            "id": str(l.id),
            "key_name": key_name_map.get(l.api_key_id, "Unknown"),
            "endpoint": l.endpoint,
            "model": l.model,
            "tokens": l.total_tokens,
            "latency_ms": l.latency_ms,
            "status_code": l.status_code,
            "created_at": l.created_at.isoformat()
        }
        for l in latest_res.scalars().all()
    ]

    return {
        "kpis": {
            "total_requests": kpi_res.total_requests or 0,
            "blocked_requests": int(kpi_res.blocked_requests or 0),
            "total_tokens": int(kpi_res.total_tokens or 0),
            "avg_latency_ms": round(float(kpi_res.avg_latency_ms or 0), 1)
        },
        "timeline": list(buckets.values()),
        "recent_logs": latest_logs
    }