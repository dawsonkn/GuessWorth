"""Import items from a JSON file into the item inventory, skipping duplicates.

    python -m app.jobs.import_items                       # sample data, auto-approved (dev)
    python -m app.jobs.import_items path.json --pending   # real imports go to review
"""
import argparse
import json
from pathlib import Path

from sqlalchemy import select

from app.core.database import SessionLocal
from app.jobs.common import dollars_to_cents, fingerprint
from app.models.item import Category, Item, ItemStatus
from app.services.image_service import clean_image_url

DEFAULT_FILE = Path(__file__).parent / "data" / "sample_items.json"


def import_file(path: Path, status: ItemStatus) -> tuple[int, int]:
    data = json.loads(path.read_text())
    added = skipped = 0
    with SessionLocal() as db:
        existing = set(db.scalars(select(Item.fingerprint)))
        for raw in data["items"]:
            category = Category(raw["category"])
            fp = fingerprint(raw["title"], category)
            if fp in existing:
                skipped += 1
                continue
            db.add(
                Item(
                    title=raw["title"][:160],
                    description=raw.get("description", "")[:2000],
                    category=category,
                    price_cents=dollars_to_cents(raw["price"]),
                    currency=raw.get("currency", "USD"),
                    source_url=raw.get("source_url"),
                    image_url=clean_image_url(raw.get("image_url")),
                    image_credit=raw.get("image_credit"),
                    fun_fact=raw.get("fun_fact"),
                    difficulty=int(raw.get("difficulty", 3)),
                    status=status,
                    fingerprint=fp,
                )
            )
            existing.add(fp)
            added += 1
        db.commit()
    return added, skipped


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("file", nargs="?", type=Path, default=DEFAULT_FILE)
    parser.add_argument("--pending", action="store_true", help="import as pending (needs admin review)")
    args = parser.parse_args()
    added, skipped = import_file(args.file, ItemStatus.pending if args.pending else ItemStatus.approved)
    print(f"Imported {added} items, skipped {skipped} duplicates.")


if __name__ == "__main__":
    main()
