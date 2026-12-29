"""Local testing tools. NEVER available in production.

Every route returns 404 unless BOTH are true:
  * ENVIRONMENT=development
  * the request comes from this machine (loopback address)
"""
import random

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import get_current_player
from app.models import Game, GameItem, GameMode, Guess, Item, ItemStatus, User
from app.services import game_service

LOOPBACK = {"127.0.0.1", "::1"}


def require_local_dev(request: Request) -> None:
    host = request.client.host if request.client else ""
    if get_settings().environment != "development" or host not in LOOPBACK:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Not Found")


router = APIRouter(prefix="/dev", include_in_schema=False, dependencies=[Depends(require_local_dev)])


@router.get("/status")
def dev_status() -> dict:
    return {"enabled": True}


@router.post("/replay-today")
def replay_today(db: Session = Depends(get_db), user: User = Depends(get_current_player)) -> dict:
    """Erase your own guesses for today's daily game so you can play it again."""
    game = game_service.get_daily_game(db, game_service.today())
    if game is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No game today")
    deleted = db.execute(delete(Guess).where(Guess.game_id == game.id, Guess.user_id == user.id)).rowcount
    db.commit()
    return {"deleted_guesses": deleted}


@router.post("/new-items-today")
def new_items_today(db: Session = Depends(get_db), _: User = Depends(get_current_player)) -> dict:
    """Swap today's daily game for a fresh random set of items (ignores the reuse cooldown)."""
    n = get_settings().items_per_game
    today = game_service.today()
    old = game_service.get_daily_game(db, today)
    old_ids = {gi.item_id for gi in old.items} if old else set()
    number = old.number if old else None
    if old:
        db.execute(delete(Guess).where(Guess.game_id == old.id))
        db.delete(old)
        db.flush()

    pool = list(db.scalars(select(Item).where(Item.status == ItemStatus.approved)))
    random.shuffle(pool)
    pool.sort(key=lambda i: i.id in old_ids)  # prefer items not in the previous set
    picked: list[Item] = []
    per_cat: dict[str, int] = {}
    for item in pool:
        if per_cat.get(item.category.value, 0) >= game_service.MAX_PER_CATEGORY:
            continue
        picked.append(item)
        per_cat[item.category.value] = per_cat.get(item.category.value, 0) + 1
        if len(picked) == n:
            break
    if len(picked) < n:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "Not enough approved items")

    picked.sort(key=lambda i: i.difficulty)
    game = Game(mode=GameMode.daily, game_date=today, number=number or 1)
    game.items = [GameItem(item_id=i.id, position=p) for p, i in enumerate(picked, start=1)]
    db.add(game)
    db.commit()
    return {"items": [i.title for i in picked]}


class PremiumIn(BaseModel):
    on: bool


@router.post("/premium")
def set_premium(body: PremiumIn, db: Session = Depends(get_db), user: User = Depends(get_current_player)) -> dict:
    """Turn Unlimited on/off for yourself without paying."""
    user.is_premium = body.on
    db.commit()
    return {"is_premium": user.is_premium}
