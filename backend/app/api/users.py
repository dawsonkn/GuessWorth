from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.rate_limit import signup_limiter
from app.core.security import get_current_player, make_player_token
from app.models.user import User
from app.schemas.user import Me, PlayerCreated, Stats
from app.services import game_service

router = APIRouter(prefix="/users", tags=["users"])


@router.post("/anonymous", response_model=PlayerCreated, dependencies=[Depends(signup_limiter)])
def create_anonymous(db: Session = Depends(get_db)) -> PlayerCreated:
    user = User()
    db.add(user)
    db.commit()
    return PlayerCreated(player_id=user.id, token=make_player_token(user.id))


@router.get("/me", response_model=Me)
def me(user: User = Depends(get_current_player)) -> Me:
    return Me(player_id=user.id, is_premium=user.is_premium)


@router.get("/me/stats", response_model=Stats)
def stats(db: Session = Depends(get_db), user: User = Depends(get_current_player)) -> Stats:
    return Stats(**game_service.compute_stats(db, user))
