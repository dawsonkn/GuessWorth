"""Schedule daily games ahead of time so the site never runs out of content.

    python -m app.jobs.schedule_daily --days 14

Exits non-zero if it could not fill the requested window (so CI can alert you).
"""
import argparse
import sys
from datetime import timedelta

from app.core.database import SessionLocal
from app.services import game_service


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--days", type=int, default=14)
    args = parser.parse_args()
    with SessionLocal() as db:
        created = game_service.schedule_daily_games(db, args.days)
        last_needed = game_service.today() + timedelta(days=args.days)
        filled = game_service.get_daily_game(db, last_needed) is not None
    print(f"Scheduled {len(created)} new daily games: {[d.isoformat() for d in created]}")
    if not filled:
        print(f"WARNING: not enough approved items to fill through {last_needed}.", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
