def test_requires_player_token(client, seeded):
    assert client.get("/api/daily").status_code == 401
    assert client.get("/api/daily", headers={"Authorization": "Bearer forged.token"}).status_code == 401


def test_forged_signature_rejected(client, seeded, player):
    pid = player["Authorization"].split()[1].split(".")[0]
    bad = {"Authorization": f"Bearer {pid}.{'0' * 64}"}
    assert client.get("/api/daily", headers=bad).status_code == 401


def test_daily_never_exposes_prices(client, seeded, player):
    res = client.get("/api/daily", headers=player)
    assert res.status_code == 200
    body = res.json()
    assert len(body["items"]) == 7
    assert "price" not in res.text and "actual_cents" not in res.text
    assert body["results"] == []


def test_guess_flow_and_one_guess_per_item(client, seeded, player):
    game = client.get("/api/daily", headers=player).json()
    item = game["items"][0]
    payload = {"game_id": game["game_id"], "item_id": item["id"], "guess_cents": 500}
    r = client.post("/api/guesses", json=payload, headers=player)
    assert r.status_code == 200
    assert 0 <= r.json()["points"] <= 100
    assert client.post("/api/guesses", json=payload, headers=player).status_code == 409
    # Only the guessed item's answer comes back on reload.
    again = client.get("/api/daily", headers=player).json()
    assert len(again["results"]) == 1


def test_guess_validation(client, seeded, player):
    game = client.get("/api/daily", headers=player).json()
    item = game["items"][0]
    for bad in (0, -5, 10**15):
        r = client.post("/api/guesses", json={"game_id": game["game_id"], "item_id": item["id"], "guess_cents": bad}, headers=player)
        assert r.status_code == 422


def test_cannot_guess_future_game(client, seeded, player, db):
    from datetime import timedelta

    from app.services import game_service

    tomorrow = game_service.get_daily_game(db, game_service.today() + timedelta(days=1))
    assert tomorrow is not None
    r = client.post("/api/guesses", json={"game_id": str(tomorrow.id), "item_id": str(tomorrow.items[0].item_id), "guess_cents": 100}, headers=player)
    assert r.status_code == 403
    assert client.get(f"/api/daily/{tomorrow.id}/summary", headers=player).status_code == 404


def test_full_game_summary_and_stats(client, seeded, player):
    game = client.get("/api/daily", headers=player).json()
    for item in game["items"]:
        client.post("/api/guesses", json={"game_id": game["game_id"], "item_id": item["id"], "guess_cents": 1000}, headers=player)
    s = client.get(f"/api/daily/{game['game_id']}/summary", headers=player).json()
    assert s["complete"] is True and s["max_points"] == 700
    stats = client.get("/api/users/me/stats", headers=player).json()
    assert stats["games_played"] == 1 and stats["current_streak"] == 1 and stats["played_today"]


def test_unlimited_requires_premium(client, seeded, player):
    assert client.post("/api/unlimited/games", headers=player).status_code == 402


def test_unlimited_excludes_scheduled_daily_items(client, seeded, player, db):
    from app.models import Game, GameItem, GameMode, User
    from app.services import game_service

    user = db.query(User).first()
    user.is_premium = True
    db.commit()
    reserved = {gi.item_id for g in db.query(Game).filter(Game.mode == GameMode.daily) for gi in g.items}
    game = game_service.create_unlimited_game(db, user)
    assert not ({gi.item_id for gi in game.items} & reserved)


def test_admin_requires_key(client, seeded):
    assert client.get("/api/admin/items").status_code == 401
    assert client.get("/api/admin/items", headers={"X-Admin-Key": "wrong"}).status_code == 401
    ok = client.get("/api/admin/items?status=approved", headers={"X-Admin-Key": "test-admin-key-that-is-long-enough-1234567890"})
    assert ok.status_code == 200


def test_payments_disabled_without_keys(client, seeded, player):
    assert client.post("/api/payments/checkout", headers=player).status_code == 503
    assert client.post("/api/payments/webhook", content=b"{}").status_code == 503
