"""
Furniture Layout Recommendation System — FastAPI application entrypoint.

Run locally: uvicorn main:app --reload --host 0.0.0.0 --port 8000
Requires MongoDB reachable at MONGODB_URI (default mongodb://localhost:27017).
"""
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from database import get_db
from layout_engine import generate_layout_options
from models import GenerateLayoutRequest, GenerateLayoutResponse
from routes import auth, layouts

logger = logging.getLogger(__name__)

app = FastAPI(
    title="Furniture Layout Recommendation API",
    description="Backend for room layout generation, auth, and PDF export.",
    version="1.0.0",
)

_origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(layouts.router, prefix="/api")


@app.on_event("startup")
async def startup_db_indexes():
    """Ensure helpful indexes exist (email unique for users)."""
    try:
        db = get_db()
        await db.users.create_index("email", unique=True)
    except Exception as exc:
        logger.warning("MongoDB index step skipped (is MongoDB running?): %s", exc)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/generate-layout", response_model=GenerateLayoutResponse)
async def generate_layout(body: GenerateLayoutRequest):
    """
    Core layout engine: returns **three** scored options (best first).

    Uses a 2D floor plan with **minimum 1 m** spacing between items (in feet).
    """
    orient = (body.room_config.orientation if body.room_config else "north")
    options = generate_layout_options(body.room, body.furniture, orient)
    best = options[0]
    return GenerateLayoutResponse(options=options, best=best)
