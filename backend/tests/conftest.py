import os
import tempfile

# Configure BEFORE the app is imported: throwaway SQLite file and test secrets.
_db_dir = tempfile.mkdtemp(prefix="guessworth-test-")
os.environ["DATABASE_URL"] = f"sqlite+pysqlite:///{_db_dir}/test.db"
os.environ["ENVIRONMENT"] = "test"
os.environ["SECRET_KEY"] = "test-secret-key-that-is-long-enough-1234567890"
os.environ["ADMIN_API_KEY"] = "test-admin-key-that-is-long-enough-1234567890"
os.environ["STRIPE_SECRET_KEY"] = ""

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

import app.models  # noqa: E402,F401
from app.core.database import Base, SessionLocal, engine  # noqa: E402
from app.jobs.common import fingerprint  # noqa: E402
from app.main import app  # noqa: E402
from app.models import Category, Item, ItemStatus  # noqa: E402
from app.services import game_service  # noqa: E402


@pytest.fixture()
def db():
    Base.metadata.create_all(engine)
    session = SessionLocal()
    yield session
    session.close()
    Base.metadata.drop_all(engine)


@pytest.fixture()
def seeded(db):
    cats = list(Category)
    for i in range(30):
        cat = cats[i % len(cats)]
        db.add(Item(title=f"Item {i}", description="d", category=cat, price_cents=(i + 1) * 1000,
                    difficulty=1 + i % 5, status=ItemStatus.approved, fingerprint=fingerprint(f"Item {i}", cat)))
    db.commit()
    game_service.schedule_daily_games(db, days_ahead=1)
    return db


@pytest.fixture()
def client(db):
    return TestClient(app)


@pytest.fixture()
def player(client):
    token = client.post("/api/users/anonymous").json()["token"]
    return {"Authorization": f"Bearer {token}"}
