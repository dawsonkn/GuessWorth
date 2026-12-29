from fastapi import APIRouter, Depends, Header, Request
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_player
from app.models.user import User
from app.services import payment_service

router = APIRouter(prefix="/payments", tags=["payments"])


@router.get("/status")
def payments_status() -> dict:
    return {"enabled": payment_service.is_enabled()}


@router.post("/checkout")
def checkout(user: User = Depends(get_current_player)) -> dict:
    if user.is_premium:
        return {"already_premium": True, "url": None}
    return {"already_premium": False, "url": payment_service.create_checkout_url(user)}


@router.post("/webhook", include_in_schema=False)
async def webhook(
    request: Request,
    stripe_signature: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> dict:
    # Raw body is required for signature verification.
    payload = await request.body()
    payment_service.handle_webhook(db, payload, stripe_signature)
    return {"received": True}
