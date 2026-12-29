from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.rate_limit import guess_limiter
from app.core.security import get_current_player
from app.models.user import User
from app.schemas.game import GuessIn, GuessResult
from app.services import game_service

router = APIRouter(prefix="/guesses", tags=["guesses"])


@router.post("", response_model=GuessResult, dependencies=[Depends(guess_limiter)])
def submit(payload: GuessIn, db: Session = Depends(get_db), user: User = Depends(get_current_player)):
    return game_service.submit_guess(db, user, payload)
