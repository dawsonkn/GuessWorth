import uuid

from pydantic import BaseModel


class PlayerCreated(BaseModel):
    player_id: uuid.UUID
    token: str


class Me(BaseModel):
    player_id: uuid.UUID
    is_premium: bool


class Stats(BaseModel):
    games_played: int
    current_streak: int
    max_streak: int
    average_score: float
    best_score: int
    # Bucketed totals: "0-99", "100-199", ... "600-700"
    distribution: dict[str, int]
    played_today: bool
