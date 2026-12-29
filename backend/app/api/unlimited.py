import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_player
from app.models.user import User
from app.schemas.game import GameOut, GameSummary
from app.services import game_service

router = APIRouter(prefix="/unlimited", tags=["unlimited"])


def require_premium(user: User = Depends(get_current_player)) -> User:
    if not user.is_premium:
        raise HTTPException(status.HTTP_402_PAYMENT_REQUIRED, "Unlimited is a premium feature")
    return user


@router.post("/games", response_model=GameOut)
def new_game(db: Session = Depends(get_db), user: User = Depends(require_premium)) -> GameOut:
    game = game_service.create_unlimited_game(db, user)
    return game_service.game_out(db, game, user)


@router.get("/games/{game_id}/summary", response_model=GameSummary)
def summary(game_id: uuid.UUID, db: Session = Depends(get_db), user: User = Depends(require_premium)):
    return game_service.summary(db, game_id, user)
