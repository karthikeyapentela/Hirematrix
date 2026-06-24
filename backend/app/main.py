"""
HireMatrix AI — FastAPI application entry point.
"""

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.core.database import Base, engine
from app.api.routes import auth, resume, analysis, ai_features, builder, interview, user


# ---------------------------------------------------------------------------
# Lifespan — runs on startup / shutdown
# ---------------------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all database tables (idempotent)
    Base.metadata.create_all(bind=engine)

    # Ensure uploads directory exists
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

    yield
    # Shutdown cleanup (if needed) goes here


# ---------------------------------------------------------------------------
# App instance
# ---------------------------------------------------------------------------
app = FastAPI(
    title="HireMatrix AI API",
    version="1.0.0",
    description=(
        "AI-powered resume analysis and career preparation platform. "
        "Provides ATS scoring, JD matching, role prediction, interview prep, "
        "and resume builder powered by Claude Sonnet."
    ),
    contact={
        "name": "HireMatrix Support",
        "url": "https://hirematrix.ai",
    },
    license_info={
        "name": "MIT",
    },
    lifespan=lifespan,
)


# ---------------------------------------------------------------------------
# CORS Middleware
# ---------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"],
)


# ---------------------------------------------------------------------------
# Static file serving — uploaded resumes
# ---------------------------------------------------------------------------
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount(
    "/uploads",
    StaticFiles(directory=settings.UPLOAD_DIR),
    name="uploads",
)


# ---------------------------------------------------------------------------
# Routers
# ---------------------------------------------------------------------------
app.include_router(auth.router,        prefix="/api/auth",      tags=["Authentication"])
app.include_router(resume.router,      prefix="/api/resume",    tags=["Resume"])
app.include_router(analysis.router,    prefix="/api/analysis",  tags=["Analysis"])
app.include_router(ai_features.router, prefix="/api/ai",        tags=["AI Features"])
app.include_router(builder.router,     prefix="/api/builder",   tags=["Builder"])
app.include_router(interview.router,   prefix="/api/interview", tags=["Interview"])
app.include_router(user.router,        prefix="/api/user",      tags=["User"])


# ---------------------------------------------------------------------------
# Root endpoints
# ---------------------------------------------------------------------------
@app.get("/", tags=["Health"])
async def root():
    """API root — confirms the server is running."""
    return {
        "message": "HireMatrix AI API",
        "version": "1.0.0",
        "docs": "/docs",
        "redoc": "/redoc",
        "health": "/health",
    }


@app.get("/health", tags=["Health"])
async def health():
    """Health check endpoint."""
    return {"status": "healthy", "version": "1.0.0"}
