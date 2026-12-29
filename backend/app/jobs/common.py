import hashlib
import re

from app.models.item import Category


def fingerprint(title: str, category: Category | str) -> str:
    cat = category.value if isinstance(category, Category) else category
    norm = re.sub(r"[^a-z0-9]+", " ", title.lower()).strip()
    return hashlib.sha256(f"{cat}|{norm}".encode()).hexdigest()


def dollars_to_cents(value: float | int | str) -> int:
    from decimal import ROUND_HALF_UP, Decimal

    cents = (Decimal(str(value)) * 100).quantize(Decimal("1"), rounding=ROUND_HALF_UP)
    if cents <= 0:
        raise ValueError("price must be positive")
    return int(cents)
