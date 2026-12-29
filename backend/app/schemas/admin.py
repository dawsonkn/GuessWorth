import uuid
from datetime import date

from pydantic import BaseModel, Field, HttpUrl

from app.models.item import Category, ItemStatus


class AdminItem(BaseModel):
    id: uuid.UUID
    title: str
    description: str
    category: Category
    price_cents: int
    currency: str
    price_verified_at: date | None
    source_url: str | None
    image_url: str | None
    image_credit: str | None
    fun_fact: str | None
    difficulty: int
    status: ItemStatus
    last_used_on: date | None

    model_config = {"from_attributes": True}


class AdminItemUpdate(BaseModel):
    title: str | None = Field(default=None, max_length=160)
    description: str | None = Field(default=None, max_length=2000)
    category: Category | None = None
    price_cents: int | None = Field(default=None, ge=1)
    source_url: HttpUrl | None = None
    image_url: HttpUrl | None = None
    image_credit: str | None = Field(default=None, max_length=300)
    fun_fact: str | None = Field(default=None, max_length=1000)
    difficulty: int | None = Field(default=None, ge=1, le=5)
    status: ItemStatus | None = None
