"""Internal content review API. Every route requires the X-Admin-Key header."""
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.rate_limit import admin_limiter
from app.core.security import require_admin
from app.models.item import Item, ItemStatus
from app.schemas.admin import AdminItem, AdminItemUpdate
from app.services import game_service, image_service

router = APIRouter(
    prefix="/admin", tags=["admin"], dependencies=[Depends(admin_limiter), Depends(require_admin)]
)


@router.get("/items", response_model=list[AdminItem])
def list_items(
    status_filter: ItemStatus = Query(default=ItemStatus.pending, alias="status"),
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    return db.scalars(select(Item).where(Item.status == status_filter).order_by(Item.created_at).limit(limit)).all()


@router.patch("/items/{item_id}", response_model=AdminItem)
def update_item(item_id: uuid.UUID, body: AdminItemUpdate, db: Session = Depends(get_db)):
    item = db.get(Item, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Item not found")
    data = body.model_dump(exclude_unset=True)
    if "image_url" in data and data["image_url"] is not None:
        url = str(data["image_url"])
        if not image_service.is_allowed_image_url(url):
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Image host is not on the allow-list")
        data["image_url"] = url
    if "source_url" in data and data["source_url"] is not None:
        data["source_url"] = str(data["source_url"])
    for key, value in data.items():
        setattr(item, key, value)
    db.commit()
    return item


@router.post("/schedule")
def schedule(days_ahead: int = Query(default=14, ge=0, le=90), db: Session = Depends(get_db)) -> dict:
    created = game_service.schedule_daily_games(db, days_ahead)
    return {"scheduled": [d.isoformat() for d in created]}
