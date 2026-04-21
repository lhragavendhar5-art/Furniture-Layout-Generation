"""Persisted layouts: CRUD for history and PDF export."""
from datetime import datetime, timezone

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Response, status

from database import get_db
from deps import get_current_user_id
from models import LayoutDetailOut, LayoutListResponse, LayoutSummaryOut
from pdf_export import build_layout_pdf

router = APIRouter(prefix="/layouts", tags=["layouts"])


def _oid(s: str) -> ObjectId:
    try:
        return ObjectId(s)
    except Exception:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Invalid id")


@router.get("", response_model=LayoutListResponse)
async def list_layouts(
    user_id: str = Depends(get_current_user_id),
    skip: int = 0,
    limit: int = 10,
):
    """Paginated layout history for the current user."""
    db = get_db()
    uid = _oid(user_id)
    total = await db.layouts.count_documents({"user_id": uid})
    cursor = (
        db.layouts.find({"user_id": uid})
        .sort("date", -1)
        .skip(max(0, skip))
        .limit(min(100, max(1, limit)))
    )
    out: list[LayoutSummaryOut] = []
    async for doc in cursor:
        room = doc.get("room") or {}
        rl = room.get("length", 0)
        rw = room.get("width", 0)
        furniture = doc.get("furniture") or []
        items = sum(
            int(f.get("quantity", 1)) for f in furniture if isinstance(f, dict)
        )
        out.append(
            LayoutSummaryOut(
                id=str(doc["_id"]),
                date=doc["date"].strftime("%m/%d/%Y")
                if isinstance(doc.get("date"), datetime)
                else "",
                room_size=f"{rl}ft x {rw}ft",
                items=items,
                free_space=float(doc.get("free_space", 0)),
            )
        )
    return LayoutListResponse(items=out, total=total)


@router.get("/{layout_id}/pdf")
async def download_pdf(layout_id: str, user_id: str = Depends(get_current_user_id)):
    """Download a PDF report for a saved layout."""
    db = get_db()
    uid = _oid(user_id)
    doc = await db.layouts.find_one({"_id": _oid(layout_id), "user_id": uid})
    if not doc:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Layout not found")
    pdf_bytes = build_layout_pdf(doc)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="layout-{layout_id}.pdf"'
        },
    )


@router.get("/{layout_id}", response_model=LayoutDetailOut)
async def get_layout(layout_id: str, user_id: str = Depends(get_current_user_id)):
    db = get_db()
    uid = _oid(user_id)
    doc = await db.layouts.find_one({"_id": _oid(layout_id), "user_id": uid})
    if not doc:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Layout not found")
    return LayoutDetailOut(
        id=str(doc["_id"]),
        user_id=str(doc["user_id"]),
        room=doc.get("room") or {},
        room_config=doc.get("room_config"),
        furniture=doc.get("furniture") or [],
        generated_options=doc.get("generated_options") or [],
        selected_index=int(doc.get("selected_index", 0)),
        free_space=float(doc.get("free_space", 0)),
        date=doc["date"].isoformat() if isinstance(doc.get("date"), datetime) else "",
    )


@router.post("", status_code=status.HTTP_201_CREATED)
async def save_layout(
    payload: dict,
    user_id: str = Depends(get_current_user_id),
):
    """Save a completed layout run to MongoDB."""
    db = get_db()
    uid = _oid(user_id)
    now = datetime.now(timezone.utc)
    doc = {
        "user_id": uid,
        "room": payload.get("room"),
        "room_config": payload.get("room_config"),
        "furniture": payload.get("furniture") or [],
        "generated_options": payload.get("generated_options") or [],
        "selected_index": int(payload.get("selected_index", 0)),
        "free_space": float(payload.get("free_space", 0)),
        "date": now,
    }
    result = await db.layouts.insert_one(doc)
    return {"id": str(result.inserted_id)}
