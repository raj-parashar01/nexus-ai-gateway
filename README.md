# NexusAI — SaaS API Gateway & Developer Telemetry Dashboard

Unified AI API gateway built with async Python **FastAPI**, **PostgreSQL**, **Redis** sliding-window rate limiting, **Docker**, and a **React + Recharts** analytics console.

## Architecture
- **Gateway Proxy (`/v1/chat/completions`)**: Validates SHA-256 hashed Bearer API keys (`nx_live_...`), enforces per-key sliding-window rate limits via Redis Sorted Sets (`ZSET`), and records non-blocking latency/token telemetry.
- **Developer Console**: JWT-authenticated React dashboard for API key lifecycle management, real-time traffic visualization, and burst stress-testing.

## Local Setup
1. **Backend**: `cd backend && pip install -r requirements.txt && uvicorn app.main:app --reload`
2. **Frontend**: `cd frontend && npm install && npm run dev`

## Live Deployment
- **Developer Console (Frontend):** https://TERA-VERCEL-LINK.vercel.app
- **API Gateway & Swagger Docs (Backend):** https://TERA-RENDER-LINK.onrender.com/docs