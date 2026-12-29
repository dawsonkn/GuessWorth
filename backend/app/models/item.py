import enum
import uuid
from datetime import date, datetime

from sqlalchemy import BigInteger, CheckConstraint, Date, DateTime, Enum, SmallInteger, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Category(str, enum.Enum):
    real_estate = "real_estate"
    vehicles = "vehicles"
    electronics = "electronics"
    luxury = "luxury"
    everyday = "everyday"
    collectibles = "collectibles"
    clothing = "clothing"
    unusual = "unusual"


class ItemStatus(str, enum.Enum):
    pending = "pending"    # generated, awaiting human review
    approved = "approved"  # eligible for scheduling
    rejected = "rejected"


class Item(Base):
    __tablename__ = "items"
    __table_args__ = (
        CheckConstraint("price_cents > 0", name="ck_item_price_positive"),
        CheckConstraint("difficulty BETWEEN 1 AND 5", name="ck_item_difficulty"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    title: Mapped[str] = mapped_column(String(160))
    description: Mapped[str] = mapped_column(Text, default="")
    category: Mapped[Category] = mapped_column(Enum(Category, name="item_category"), index=True)
    # Money is stored as integer cents. Never floats.
    price_cents: Mapped[int] = mapped_column(BigInteger)
    currency: Mapped[str] = mapped_column(String(3), default="USD")
    price_verified_at: Mapped[date | None] = mapped_column(Date, nullable=True)
    source_url: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    image_url: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    image_credit: Mapped[str | None] = mapped_column(String(300), nullable=True)
    fun_fact: Mapped[str | None] = mapped_column(Text, nullable=True)
    difficulty: Mapped[int] = mapped_column(SmallInteger, default=3)  # 1 (easy) .. 5 (hard)
    status: Mapped[ItemStatus] = mapped_column(
        Enum(ItemStatus, name="item_status"), default=ItemStatus.pending, index=True
    )
    # Normalized title + category hash used to block duplicate imports.
    fingerprint: Mapped[str] = mapped_column(String(64), unique=True)
    last_used_on: Mapped[date | None] = mapped_column(Date, nullable=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
