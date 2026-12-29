from app.services.scoring_service import emoji_for_points, rank_for, score_guess


def test_exact_guess_is_perfect():
    assert score_guess(10_000, 10_000).points == 100


def test_within_tolerance_is_perfect():
    assert score_guess(10_150, 10_000).points == 100


def test_half_off_is_half_points():
    assert score_guess(5_000, 10_000).points == 50
    assert score_guess(15_000, 10_000).points == 50


def test_way_off_is_zero_never_negative():
    assert score_guess(1_000_000, 10_000).points == 0
    assert score_guess(1, 10_000).points == 0


def test_emoji_and_rank():
    assert emoji_for_points(95) == "🟩"
    assert emoji_for_points(10) == "🟥"
    assert rank_for(700, 700)[0] == "Human Price Tag"
    assert rank_for(0, 700)[0] == "Totally Out of Touch"
