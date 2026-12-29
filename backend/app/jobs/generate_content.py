"""Content pipeline (phase 3): fetch real products -> AI copy -> pending review.

Flow
  1. A ProductSource returns candidates with a VERIFIED price and a source URL.
  2. ai_service writes the title / description / category / fun fact (never the price).
  3. Items are saved as `pending`; a human approves them in the admin dashboard.
  4. schedule_daily.py only ever uses `approved` items.

    python -m app.jobs.generate_content --limit 20
"""
import argparse
from dataclasses import dataclass
from datetime import date

from sqlalchemy import select

from app.core.database import SessionLocal
from app.jobs.common import dollars_to_cents, fingerprint
from app.models.item import Category, Item, ItemStatus
from app.services import ai_service
from app.services.image_service import clean_image_url


@dataclass
class Candidate:
    raw_title: str
    raw_description: str
    price: float          # from the source, never from AI
    currency: str
    source_url: str       # where the price can be verified
    image_url: str | None
    image_credit: str | None
    hint_category: str | None = None


class ProductSource:
    """Implement one of these per data provider (a retailer API, listings feed, etc.).
    Only use sources whose terms allow this use, and keep API keys in backend/.env."""

    name = "base"

    def fetch(self, limit: int) -> list[Candidate]:
        raise NotImplementedError


SOURCES: list[ProductSource] = []  # e.g. [MyRetailerSource()]


def run(limit: int) -> int:
    if not SOURCES:
        print("No product sources configured yet. Add one to SOURCES in generate_content.py.")
        return 0
    if not ai_service.is_enabled():
        print("AI enrichment disabled (AI_API_KEY / AI_MODEL unset); nothing to do.")
        return 0

    saved = 0
    with SessionLocal() as db:
        existing = set(db.scalars(select(Item.fingerprint)))
        for source in SOURCES:
            for c in source.fetch(limit):
                if not c.source_url.startswith("https://"):
                    continue
                try:
                    e = ai_service.enrich(c.raw_title, c.raw_description, c.hint_category)
                except Exception as exc:  # one bad item shouldn't stop the batch
                    print(f"skip {c.raw_title!r}: {exc}")
                    continue
                fp = fingerprint(e.title, e.category)
                if fp in existing:
                    continue
                db.add(
                    Item(
                        title=e.title,
                        description=e.description,
                        category=Category(e.category),
                        price_cents=dollars_to_cents(c.price),
                        currency=c.currency,
                        price_verified_at=date.today(),
                        source_url=c.source_url,
                        image_url=clean_image_url(c.image_url),
                        image_credit=c.image_credit,
                        fun_fact=e.fun_fact,
                        difficulty=e.difficulty,
                        status=ItemStatus.pending,
                        fingerprint=fp,
                    )
                )
                existing.add(fp)
                saved += 1
        db.commit()
    print(f"Saved {saved} pending items for review.")
    return saved


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--limit", type=int, default=20)
    run(parser.parse_args().limit)


if __name__ == "__main__":
    main()
