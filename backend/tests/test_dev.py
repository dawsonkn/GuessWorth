import pytest
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.main import app


def _player(c):
    return {"Authorization": f"Bearer {c.post('/api/users/anonymous').json()['token']}"}


@pytest.fixture()
def dev_mode(monkeypatch):
    monkeypatch.setattr(get_settings(), "environment", "development")


def test_dev_routes_hidden_outside_development(seeded):
    c = TestClient(app, client=("127.0.0.1", 50000))
    assert c.get("/api/dev/status").status_code == 404
    assert c.post("/api/dev/premium", json={"on": True}, headers=_player(c)).status_code == 404


def test_dev_routes_hidden_from_non_local_clients(seeded, dev_mode):
    c = TestClient(app, client=("203.0.113.9", 50000))
    assert c.get("/api/dev/status").status_code == 404


def test_replay_and_reroll_on_localhost(seeded, dev_mode):
    c = TestClient(app, client=("127.0.0.1", 50000))
    h = _player(c)
    assert c.get("/api/dev/status").status_code == 200
    g = c.get("/api/daily", headers=h).json()
    c.post("/api/guesses", json={"game_id": g["game_id"], "item_id": g["items"][0]["id"], "guess_cents": 100}, headers=h)
    assert c.post("/api/dev/replay-today", headers=h).json()["deleted_guesses"] == 1
    assert c.get("/api/daily", headers=h).json()["results"] == []

    old_ids = {i["id"] for i in g["items"]}
    assert c.post("/api/dev/new-items-today", headers=h).status_code == 200
    g2 = c.get("/api/daily", headers=h).json()
    assert g2["game_id"] != g["game_id"] and len(g2["items"]) == 7
    assert {i["id"] for i in g2["items"]} != old_ids

    assert c.post("/api/dev/premium", json={"on": True}, headers=h).json()["is_premium"] is True
    assert c.post("/api/unlimited/games", headers=h).status_code == 200
