"""Anonymous player identity and admin authentication.

Players get a random UUID plus an HMAC signature (no account needed). The token is
opaque to the browser; the server verifies the signature on each request, so a player
cannot impersonate another player by editing their id.
"""
import hashlib
import hmac
import uuid

from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.models.user import User


def _sign(player_id: str) -> str:
    key = get_settings().secret_key.encode()
    return hmac.new(key, player_id.encode(), hashlib.sha256).hexdigest()


def make_player_token(player_id: uuid.UUID) -> str:
    pid = str(player_id)
    return f"{pid}.{_sign(pid)}"


def parse_player_token(token: str) -> uuid.UUID | None:
    try:
        pid, sig = token.split(".", 1)
        parsed = uuid.UUID(pid)
    except (ValueError, AttributeError):
        return None
    if not hmac.compare_digest(sig, _sign(str(parsed))):
        return None
    return parsed


def _bearer(authorization: str | None) -> str | None:
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    return authorization[7:].strip()


def get_current_player(
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> User:
    token = _bearer(authorization)
    player_id = parse_player_token(token) if token else None
    if player_id is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Missing or invalid player token")
    user = db.get(User, player_id)
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Unknown player")
    return user


def require_admin(x_admin_key: str | None = Header(default=None)) -> None:
    expected = get_settings().admin_api_key
    if not expected or not x_admin_key or not hmac.compare_digest(x_admin_key, expected):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Admin key required")
