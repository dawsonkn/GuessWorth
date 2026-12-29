"""Response/request shapes. Public item schemas deliberately have NO price field."""
import uuid
from datetime import date, datetime

from pydantic import BaseModel, Field

from app.models.item import Category

# $1 billion cap: blocks absurd values and integer overflow games.
MAX_GUESS_CENTS = 100_000_000_000


class PublicItem(BaseModel):
    id: uuid.UUID
    position: int
    title: str
    description: str
    category: Category
    image_url: str | None
    image_credit: str | None


class GuessIn(BaseModel):
    game_id: uuid.UUID
    item_id: uuid.UUID
    guess_cents: int = Field(ge=1, le=MAX_GUESS_CENTS)


class GuessResult(BaseModel):
    item_id: uuid.UUID
    guess_cents: int
    actual_cents: int
    difference_cents: int
    percent_off: float
    points: int
    emoji: str
    fun_fact: str | None
    source_url: str | None


class GameOut(BaseModel):
    game_id: uuid.UUID
    mode: str
    number: int | None
    game_date: date | None
    next_game_at: datetime | None
    items: list[PublicItem]
    # Results the player has already earned (lets them resume / revisit). Only for
    # items they've guessed, so unanswered prices are never sent.
    results: list[GuessResult]
    max_points: int


class GameSummary(BaseModel):
    game_id: uuid.UUID
    number: int | None
    total_points: int
    max_points: int
    rank_title: str
    rank_blurb: str
    results: list[GuessResult]
    complete: bool
