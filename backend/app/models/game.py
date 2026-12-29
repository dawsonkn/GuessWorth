import enum
import uuid
from datetime import date, datetime

from sqlalchemy import Date, DateTime, Enum, ForeignKey, SmallInteger, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class GameMode(str, enum.Enum):
    daily = "daily"
    unlimited = "unlimited"


class Game(Base):
    """A set of items. Daily games are shared by everyone; unlimited games belong to one player."""

    __tablename__ = "games"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    mode: Mapped[GameMode] = mapped_column(Enum(GameMode, name="game_mode"), index=True)
    game_date: Mapped[date | None] = mapped_column(Date, unique=True, nullable=True)  # daily only
    number: Mapped[int | None] = mapped_column(nullable=True)  # "GuessWorth #42" (daily only)
    owner_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    items: Mapped[list["GameItem"]] = relationship(
        back_populates="game", order_by="GameItem.position", cascade="all, delete-orphan"
    )


class GameItem(Base):
    __tablename__ = "game_items"
    __table_args__ = (
        UniqueConstraint("game_id", "position", name="uq_game_position"),
    )

    game_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("games.id", ondelete="CASCADE"), primary_key=True)
    item_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("items.id", ondelete="RESTRICT"), primary_key=True)
    position: Mapped[int] = mapped_column(SmallInteger)

    game: Mapped[Game] = relationship(back_populates="items")
    item: Mapped["Item"] = relationship("Item")  # noqa: F821

