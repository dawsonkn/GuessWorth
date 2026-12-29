"""initial schema

Revision ID: 0001
Revises:
Create Date: 2026-12-28
"""
import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None

CATEGORIES = ("real_estate", "vehicles", "electronics", "luxury", "everyday", "collectibles", "clothing", "unusual")


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("is_premium", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("stripe_customer_id", sa.String(100)),
        sa.Column("stripe_checkout_session_id", sa.String(200), unique=True),
        sa.Column("email", sa.String(320), unique=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_table(
        "items",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("title", sa.String(160), nullable=False),
        sa.Column("description", sa.Text(), nullable=False, server_default=""),
        sa.Column("category", sa.Enum(*CATEGORIES, name="item_category"), nullable=False),
        sa.Column("price_cents", sa.BigInteger(), nullable=False),
        sa.Column("currency", sa.String(3), nullable=False, server_default="USD"),
        sa.Column("price_verified_at", sa.Date()),
        sa.Column("source_url", sa.String(1000)),
        sa.Column("image_url", sa.String(1000)),
        sa.Column("image_credit", sa.String(300)),
        sa.Column("fun_fact", sa.Text()),
        sa.Column("difficulty", sa.SmallInteger(), nullable=False, server_default="3"),
        sa.Column("status", sa.Enum("pending", "approved", "rejected", name="item_status"), nullable=False, server_default="pending"),
        sa.Column("fingerprint", sa.String(64), nullable=False, unique=True),
        sa.Column("last_used_on", sa.Date()),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint("price_cents > 0", name="ck_item_price_positive"),
        sa.CheckConstraint("difficulty BETWEEN 1 AND 5", name="ck_item_difficulty"),
    )
    op.create_index("ix_items_category", "items", ["category"])
    op.create_index("ix_items_status", "items", ["status"])
    op.create_index("ix_items_last_used_on", "items", ["last_used_on"])

    op.create_table(
        "games",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("mode", sa.Enum("daily", "unlimited", name="game_mode"), nullable=False),
        sa.Column("game_date", sa.Date(), unique=True),
        sa.Column("number", sa.Integer()),
        sa.Column("owner_id", sa.Uuid(), sa.ForeignKey("users.id", ondelete="CASCADE")),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_games_mode", "games", ["mode"])
    op.create_index("ix_games_owner_id", "games", ["owner_id"])

    op.create_table(
        "game_items",
        sa.Column("game_id", sa.Uuid(), sa.ForeignKey("games.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("item_id", sa.Uuid(), sa.ForeignKey("items.id", ondelete="RESTRICT"), primary_key=True),
        sa.Column("position", sa.SmallInteger(), nullable=False),
        sa.UniqueConstraint("game_id", "position", name="uq_game_position"),
    )

    op.create_table(
        "guesses",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("user_id", sa.Uuid(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("game_id", sa.Uuid(), sa.ForeignKey("games.id", ondelete="CASCADE"), nullable=False),
        sa.Column("item_id", sa.Uuid(), sa.ForeignKey("items.id", ondelete="RESTRICT"), nullable=False),
        sa.Column("guess_cents", sa.BigInteger(), nullable=False),
        sa.Column("points", sa.SmallInteger(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.UniqueConstraint("user_id", "game_id", "item_id", name="uq_one_guess"),
        sa.CheckConstraint("guess_cents > 0", name="ck_guess_positive"),
        sa.CheckConstraint("points BETWEEN 0 AND 100", name="ck_guess_points"),
    )
    op.create_index("ix_guesses_user_id", "guesses", ["user_id"])
    op.create_index("ix_guesses_game_id", "guesses", ["game_id"])


def downgrade() -> None:
    op.drop_table("guesses")
    op.drop_table("game_items")
    op.drop_table("games")
    op.drop_table("items")
    op.drop_table("users")
    for enum in ("game_mode", "item_status", "item_category"):
        sa.Enum(name=enum).drop(op.get_bind(), checkfirst=True)
