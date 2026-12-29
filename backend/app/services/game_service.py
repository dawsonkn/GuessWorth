import random
import uuid
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.core.config import get_settings
from app.models import Game, GameItem, GameMode, Guess, Item, ItemStatus, User
from app.schemas.game import GameOut, GameSummary, GuessIn, GuessResult, PublicItem
from app.services import scoring_service

# An item can't reappear in the daily game within this many days.
REUSE_COOLDOWN_DAYS = 180
MAX_PER_CATEGORY = 2


# ---------- time ----------

def _tz() -> ZoneInfo:
    return ZoneInfo(get_settings().game_timezone)


def today() -> date:
    return datetime.now(_tz()).date()


def next_game_at() -> datetime:
    tomorrow = today() + timedelta(days=1)
    return datetime.combine(tomorrow, time.min, tzinfo=_tz())


# ---------- reads ----------

def _load_game(db: Session, game_id: uuid.UUID) -> Game | None:
    return db.scalar(
        select(Game).where(Game.id == game_id).options(selectinload(Game.items).selectinload(GameItem.item))
    )


def get_daily_game(db: Session, day: date) -> Game | None:
    return db.scalar(
        select(Game)
        .where(Game.mode == GameMode.daily, Game.game_date == day)
        .options(selectinload(Game.items).selectinload(GameItem.item))
    )


def _results_for(db: Session, game: Game, user: User) -> list[GuessResult]:
    guesses = {g.item_id: g for g in db.scalars(select(Guess).where(Guess.game_id == game.id, Guess.user_id == user.id))}
    out = []
    for gi in game.items:
        g = guesses.get(gi.item_id)
        if g:
            out.append(_result(gi.item, g.guess_cents, g.points))
    return out


def _result(item: Item, guess_cents: int, points: int) -> GuessResult:
    score = scoring_service.score_guess(guess_cents, item.price_cents)
    return GuessResult(
        item_id=item.id,
        guess_cents=guess_cents,
        actual_cents=item.price_cents,
        difference_cents=score.difference_cents,
        percent_off=score.percent_off,
        points=points,
        emoji=scoring_service.emoji_for_points(points),
        fun_fact=item.fun_fact,
        source_url=item.source_url,
    )


def game_out(db: Session, game: Game, user: User) -> GameOut:
    items = [
        PublicItem(
            id=gi.item.id,
            position=gi.position,
            title=gi.item.title,
            description=gi.item.description,
            category=gi.item.category,
            image_url=gi.item.image_url,
            image_credit=gi.item.image_credit,
        )
        for gi in game.items
    ]
    return GameOut(
        game_id=game.id,
        mode=game.mode.value,
        number=game.number,
        game_date=game.game_date,
        next_game_at=next_game_at() if game.mode == GameMode.daily else None,
        items=items,
        results=_results_for(db, game, user),
        max_points=len(items) * scoring_service.MAX_POINTS_PER_ITEM,
    )


def _check_access(game: Game, user: User) -> None:
    if game.mode == GameMode.daily:
        if game.game_date != today():
            # Future games must stay secret; past games are read-only for now.
            raise HTTPException(status.HTTP_403_FORBIDDEN, "This game is not open")
    elif game.owner_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Game not found")


def summary(db: Session, game_id: uuid.UUID, user: User) -> GameSummary:
    game = _load_game(db, game_id)
    if game is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Game not found")
    if game.mode == GameMode.unlimited and game.owner_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Game not found")
    if game.mode == GameMode.daily and (game.game_date is None or game.game_date > today()):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Game not found")
    results = _results_for(db, game, user)
    total = sum(r.points for r in results)
    max_total = len(game.items) * scoring_service.MAX_POINTS_PER_ITEM
    title, blurb = scoring_service.rank_for(total, max_total)
    return GameSummary(
        game_id=game.id,
        number=game.number,
        total_points=total,
        max_points=max_total,
        rank_title=title,
        rank_blurb=blurb,
        results=results,
        complete=len(results) == len(game.items),
    )


# ---------- writes ----------

def submit_guess(db: Session, user: User, payload: GuessIn) -> GuessResult:
    game = _load_game(db, payload.game_id)
    if game is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Game not found")
    _check_access(game, user)

    game_item = next((gi for gi in game.items if gi.item_id == payload.item_id), None)
    if game_item is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Item is not part of this game")

    existing = db.scalar(
        select(Guess).where(Guess.user_id == user.id, Guess.game_id == game.id, Guess.item_id == payload.item_id)
    )
    if existing:
        raise HTTPException(status.HTTP_409_CONFLICT, "You already guessed this item")

    item = game_item.item
    score = scoring_service.score_guess(payload.guess_cents, item.price_cents)
    db.add(Guess(user_id=user.id, game_id=game.id, item_id=item.id, guess_cents=payload.guess_cents, points=score.points))
    try:
        db.commit()
    except IntegrityError:  # two requests raced; the DB constraint wins
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "You already guessed this item") from None
    return _result(item, payload.guess_cents, score.points)


def _reserved_item_ids(db: Session) -> set[uuid.UUID]:
    """Items in today's or any future daily game. Never shown in Unlimited (it would leak answers)."""
    rows = db.scalars(
        select(GameItem.item_id).join(Game).where(Game.mode == GameMode.daily, Game.game_date >= today())
    )
    return set(rows)


def create_unlimited_game(db: Session, user: User) -> Game:
    n = get_settings().items_per_game
    reserved = _reserved_item_ids(db)
    pool = [i for i in db.scalars(select(Item.id).where(Item.status == ItemStatus.approved)) if i not in reserved]
    if len(pool) < n:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Not enough items available right now")
    chosen = random.sample(pool, n)
    game = Game(mode=GameMode.unlimited, owner_id=user.id)
    game.items = [GameItem(item_id=iid, position=pos) for pos, iid in enumerate(chosen, start=1)]
    db.add(game)
    db.commit()
    return _load_game(db, game.id)  # type: ignore[return-value]


def schedule_daily_games(db: Session, days_ahead: int, start: date | None = None) -> list[date]:
    """Create any missing daily games from `start` (default: today) through `days_ahead` days.

    Picks approved items not used within the cooldown, at most MAX_PER_CATEGORY per category,
    and mixes difficulties. Returns the dates that were newly scheduled.
    """
    n = get_settings().items_per_game
    start = start or today()
    created: list[date] = []
    last_number = db.scalar(select(func.max(Game.number)).where(Game.mode == GameMode.daily)) or 0

    for offset in range(days_ahead + 1):
        day = start + timedelta(days=offset)
        if get_daily_game(db, day):
            continue
        cutoff = day - timedelta(days=REUSE_COOLDOWN_DAYS)
        candidates = list(
            db.scalars(
                select(Item).where(
                    Item.status == ItemStatus.approved,
                    (Item.last_used_on.is_(None)) | (Item.last_used_on < cutoff),
                )
            )
        )
        random.shuffle(candidates)
        # Least-recently-used first, so the whole library rotates.
        candidates.sort(key=lambda i: i.last_used_on or date.min)

        picked: list[Item] = []
        per_cat: dict[str, int] = {}
        for item in candidates:
            if per_cat.get(item.category.value, 0) >= MAX_PER_CATEGORY:
                continue
            picked.append(item)
            per_cat[item.category.value] = per_cat.get(item.category.value, 0) + 1
            if len(picked) == n:
                break
        if len(picked) < n:
            break  # Out of content. The caller should alert someone.

        picked.sort(key=lambda i: i.difficulty)  # ramp from easy to hard
        last_number += 1
        game = Game(mode=GameMode.daily, game_date=day, number=last_number)
        game.items = [GameItem(item_id=item.id, position=pos) for pos, item in enumerate(picked, start=1)]
        for item in picked:
            item.last_used_on = day
        db.add(game)
        db.commit()
        created.append(day)
    return created


# ---------- stats ----------

def compute_stats(db: Session, user: User) -> dict:
    n = get_settings().items_per_game
    rows = db.execute(
        select(Game.game_date, func.count(Guess.id), func.sum(Guess.points))
        .join(Guess, Guess.game_id == Game.id)
        .where(Guess.user_id == user.id, Game.mode == GameMode.daily)
        .group_by(Game.game_date)
    ).all()
    completed = {d: int(total or 0) for d, count, total in rows if count >= n}
    dates = sorted(completed)

    max_streak = run = 0
    prev: date | None = None
    for d in dates:
        run = run + 1 if prev and d - prev == timedelta(days=1) else 1
        max_streak = max(max_streak, run)
        prev = d

    # Current streak counts back from today (or yesterday, if today isn't played yet).
    t = today()
    cursor = t if t in completed else t - timedelta(days=1)
    current = 0
    while cursor in completed:
        current += 1
        cursor -= timedelta(days=1)

    max_total = n * scoring_service.MAX_POINTS_PER_ITEM
    labels = [f"{lo}-{min(lo + 99, max_total) if lo + 100 < max_total else max_total}" for lo in range(0, max_total, 100)]
    buckets = dict.fromkeys(labels, 0)
    for total in completed.values():
        buckets[labels[min(total // 100, len(labels) - 1)]] += 1

    scores = list(completed.values())
    return {
        "games_played": len(scores),
        "current_streak": current,
        "max_streak": max_streak,
        "average_score": round(sum(scores) / len(scores), 1) if scores else 0.0,
        "best_score": max(scores) if scores else 0,
        "distribution": buckets,
        "played_today": t in completed,
    }
