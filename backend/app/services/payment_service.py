"""Stripe integration for the $4.99 lifetime Unlimited purchase.

Security notes:
  * The secret key and webhook secret are server-side only.
  * Premium is granted ONLY from a signature-verified Stripe webhook, never from a
    browser redirect (the success URL can be visited by anyone).
"""
import uuid

import stripe
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models.user import User


def is_enabled() -> bool:
    s = get_settings()
    return bool(s.stripe_secret_key and s.stripe_webhook_secret and s.stripe_price_id)


def _client() -> None:
    if not is_enabled():
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Payments are not configured")
    stripe.api_key = get_settings().stripe_secret_key


def create_checkout_url(user: User) -> str:
    _client()
    s = get_settings()
    session = stripe.checkout.Session.create(
        mode="payment",
        line_items=[{"price": s.stripe_price_id, "quantity": 1}],
        client_reference_id=str(user.id),
        metadata={"player_id": str(user.id), "product": "unlimited_lifetime"},
        success_url=f"{s.frontend_url}/unlimited?checkout=success",
        cancel_url=f"{s.frontend_url}/unlimited?checkout=cancel",
    )
    return session.url


def handle_webhook(db: Session, payload: bytes, signature: str | None) -> None:
    _client()
    if not signature:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Missing signature")
    try:
        event = stripe.Webhook.construct_event(payload, signature, get_settings().stripe_webhook_secret)
    except (ValueError, stripe.SignatureVerificationError):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Invalid webhook") from None

    if event["type"] != "checkout.session.completed":
        return
    session = event["data"]["object"]
    if session.get("payment_status") != "paid":
        return
    try:
        player_id = uuid.UUID(session.get("client_reference_id") or "")
    except ValueError:
        return
    user = db.get(User, player_id)
    if user is None:
        return
    user.is_premium = True
    user.stripe_customer_id = session.get("customer")
    user.stripe_checkout_session_id = session.get("id")
    db.commit()
