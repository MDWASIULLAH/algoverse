"""
Mentor Models
"""
import uuid
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import String, Text, DateTime, Integer, ForeignKey, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB

from app.core.database import Base


class MentorConversation(Base):
    """AI Mentor conversation."""

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("user.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    title: Mapped[Optional[str]] = mapped_column(
        String(500),
        nullable=True,
    )
    is_archived: Mapped[bool] = mapped_column(
        default=False,
        nullable=False,
    )
    message_count: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    last_message_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    queries: Mapped[List["MentorQuery"]] = relationship(
        "MentorQuery",
        back_populates="conversation",
        cascade="all, delete-orphan",
        lazy="dynamic",
        order_by="MentorQuery.created_at",
    )

    __table_args__ = (
        Index("ix_mentor_conversation_user_updated", "user_id", "updated_at"),
    )

    def __repr__(self) -> str:
        return f"<MentorConversation(id={self.id}, user_id={self.user_id}, title={self.title})>"


class MentorQuery(Base):
    """Individual query in a mentor conversation."""

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    conversation_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("mentor_conversation.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("user.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    query: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    context: Mapped[Optional[dict]] = mapped_column(
        JSONB,
        nullable=True,
    )
    response: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    model_used: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )
    tokens_used: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    latency_ms: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    conversation: Mapped["MentorConversation"] = relationship(
        "MentorConversation",
        back_populates="queries",
    )

    __table_args__ = (
        Index("ix_mentor_query_conversation_created", "conversation_id", "created_at"),
        Index("ix_mentor_query_user_created", "user_id", "created_at"),
    )

    def __repr__(self) -> str:
        return f"<MentorQuery(id={self.id}, conversation_id={self.conversation_id})>"