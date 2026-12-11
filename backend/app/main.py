from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routes import auth_routes, key_routes, gateway_routes, analytics_routes

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup par PostgreSQL tables automatically create hongi
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield

app = FastAPI(
    title="NexusAI API Gateway & Telemetry Engine",
    version="1.0.0",
    lifespan=lifespan
)

# CORS setup (Local React + Vercel production ke liye)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_origin_regex="https://.*\\.vercel\\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router)
app.include_router(key_routes.router)
app.include_router(gateway_routes.router)
app.include_router(analytics_routes.router)

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "nexus-ai-gateway"}
@app.get("/")
async def root():
    return {"service": "NexusAI API Gateway", "docs": "/docs", "health": "/health"}