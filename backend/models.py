"""Pydantic models for API request/response validation."""
from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, EmailStr, Field


# --- Auth ---
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserPublic(BaseModel):
    id: str
    email: str


# --- Room & furniture ---
RoomShape = Literal["rectangle", "square", "l-shape"]


class RoomDetails(BaseModel):
    length: float = Field(gt=0)
    width: float = Field(gt=0)
    height: float = Field(gt=0)
    shape: RoomShape = "rectangle"


class FurnitureItemIn(BaseModel):
    type: Literal[
        "bed",
        "sofa",
        "table",
        "chair",
        "wardrobe",
        "desk",
        "tv_unit",
        "dining_table",
    ]
    length: float = Field(gt=0)
    width: float = Field(gt=0)
    depth: float = Field(default=1, gt=0)
    quantity: int = Field(ge=1, le=20)
    rotation: int = 0


class RoomConfigIn(BaseModel):
    """Orientation for the room (affects layout engine tie-breakers)."""

    orientation: Literal["north", "south", "east", "west"] = "north"


class PlacedItem(BaseModel):
    type: str
    x: float
    y: float
    rotation: int = 0
    length: float
    width: float


class LayoutOption(BaseModel):
    """One scored layout suggestion."""

    layout: list[PlacedItem]
    free_space: float
    valid: bool
    score: float = Field(description="0–1 space utilization (higher = better use of room)")


class GenerateLayoutRequest(BaseModel):
    room: RoomDetails
    furniture: list[FurnitureItemIn]
    room_config: RoomConfigIn | None = None


class GenerateLayoutResponse(BaseModel):
    """Returns three ranked options plus the best one."""

    options: list[LayoutOption]
    best: LayoutOption


# --- Persisted layout document ---
class LayoutDocument(BaseModel):
    user_id: str
    room: dict[str, Any]
    room_config: dict[str, Any] | None = None
    furniture: list[dict[str, Any]]
    generated_options: list[dict[str, Any]]
    selected_index: int = 0
    free_space: float
    date: datetime


class LayoutSummaryOut(BaseModel):
    id: str
    date: str
    room_size: str
    items: int
    free_space: float


class LayoutListResponse(BaseModel):
    items: list[LayoutSummaryOut]
    total: int


class LayoutDetailOut(BaseModel):
    id: str
    user_id: str
    room: dict[str, Any]
    room_config: dict[str, Any] | None
    furniture: list[dict[str, Any]]
    generated_options: list[dict[str, Any]]
    selected_index: int
    free_space: float
    date: str
