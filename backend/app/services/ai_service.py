"""AI enrichment for the content pipeline (NOT used by the live game).

Rules this module must follow:
  * AI only writes copy: titles, descriptions, category, difficulty, fun facts.
  * AI NEVER supplies or changes a price. Prices come only from a verified source.
  * Output is untrusted: validate it, and every item still goes through human review.

The provider call is intentionally left unimplemented until you pick an AI provider and
set AI_API_KEY / AI_MODEL in backend/.env (never in the frontend).
"""
from dataclasses import dataclass

from app.core.config import get_settings
from app.models.item import Category


@dataclass
class Enrichment:
    title: str
    description: str
    category: Category
    difficulty: int
    fun_fact: str | None


class AIUnavailable(RuntimeError):
    pass


def is_enabled() -> bool:
    s = get_settings()
    return bool(s.ai_api_key and s.ai_model)


def enrich(raw_title: str, raw_description: str, hint_category: str | None = None) -> Enrichment:
    if not is_enabled():
        raise AIUnavailable("AI enrichment is disabled: set AI_API_KEY and AI_MODEL")
    # TODO(phase 3): call your AI provider here and ask for strict JSON with
    # {title, description, category, difficulty, fun_fact}. Do NOT include the price in
    # the prompt's requested output. Then pass the reply through validate().
    raise NotImplementedError("Wire up your AI provider in ai_service.enrich")


def validate(data: dict) -> Enrichment:
    """Validate AI JSON output before it touches the database."""
    title = str(data.get("title", "")).strip()[:160]
    if not title:
        raise ValueError("AI returned an empty title")
    category = Category(data.get("category"))  # raises on unknown categories
    difficulty = int(data.get("difficulty", 3))
    if not 1 <= difficulty <= 5:
        raise ValueError("difficulty out of range")
    fun_fact = data.get("fun_fact")
    return Enrichment(
        title=title,
        description=str(data.get("description", "")).strip()[:2000],
        category=category,
        difficulty=difficulty,
        fun_fact=str(fun_fact).strip()[:1000] if fun_fact else None,
    )
