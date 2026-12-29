"""Server-side scoring. The browser never computes points or sees prices early."""
from dataclasses import dataclass

MAX_POINTS_PER_ITEM = 100
# Within this fraction of the real price = perfect score.
PERFECT_TOLERANCE = 0.02
# Being off by this fraction (or more) of the real price = 0 points.
ZERO_POINT_ERROR = 1.0


@dataclass(frozen=True)
class Score:
    points: int
    percent_off: float
    difference_cents: int


def score_guess(guess_cents: int, actual_cents: int) -> Score:
    if actual_cents <= 0:
        raise ValueError("actual price must be positive")
    if guess_cents <= 0:
        return Score(0, 100.0, guess_cents - actual_cents)
    diff = guess_cents - actual_cents
    error = abs(diff) / actual_cents
    if error <= PERFECT_TOLERANCE:
        points = MAX_POINTS_PER_ITEM
    else:
        ratio = max(0.0, 1.0 - error / ZERO_POINT_ERROR)
        points = round(MAX_POINTS_PER_ITEM * ratio)
    return Score(points=points, percent_off=round(error * 100, 1), difference_cents=diff)


def emoji_for_points(points: int) -> str:
    if points >= 90:
        return "🟩"
    if points >= 70:
        return "🟨"
    if points >= 40:
        return "🟧"
    return "🟥"


# (minimum fraction of max score, title, blurb)
_RANKS: list[tuple[float, str, str]] = [
    (0.93, "Human Price Tag", "Retailers want to study you."),
    (0.80, "Certified Appraiser", "You read receipts for fun, don't you?"),
    (0.65, "Savvy Shopper", "Solid. Your wallet trusts you."),
    (0.50, "Casual Browser", "You've been to a store. Recently-ish."),
    (0.35, "Window Shopper", "You look at price tags but don't read them."),
    (0.20, "Lost in the Mall", "Someone else does your shopping."),
    (0.0, "Totally Out of Touch", "Do you still think a coffee costs a nickel?"),
]


def rank_for(total: int, max_total: int) -> tuple[str, str]:
    frac = total / max_total if max_total else 0
    for threshold, title, blurb in _RANKS:
        if frac >= threshold:
            return title, blurb
    return _RANKS[-1][1], _RANKS[-1][2]
