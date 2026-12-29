import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_player
from app.models.user import User
from app.schemas.game import GameOut, GameSummary
from app.services import game_service

router = APIRouter(prefix="/daily", tags=["daily"])


@router.get("", response_model=GameOut)
def get_today(db: Session = Depends(get_db), user: User = Depends(get_current_player)) -> GameOut:
    game = game_service.get_daily_game(db, game_service.today())
    if game is None:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Today's game isn't ready yet")
    return game_service.game_out(db, game, user)


@router.get("/{game_id}/summary", response_model=GameSummary)
def get_summary(game_id: uuid.UUID, db: Session = Depends(get_db), user: User = Depends(get_current_player)):
    return game_service.summary(db, game_id, user)
