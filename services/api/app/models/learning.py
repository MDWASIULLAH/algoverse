"""
Learning Models
"""
import uuid
from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import String, Text, DateTime, Float, Integer, ForeignKey, Index, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB, ARRAY

from app.core.database import Base


class LearningProgress(Base):
    """User learning progress per topic."""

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
    topic_id: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True,
    )
    topic_name: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )
    category: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True,
    )
    mastery_level: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )
    time_spent_seconds: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    problems_solved: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    problems_attempted: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    last_activity_at: Mapped[Optional[datetime]] = mapped_column(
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

    __table_args__ = (
        UniqueConstraint("user_id", "topic_id", name="uq_learning_progress_user_topic"),
        Index("ix_learning_progress_user_category", "user_id", "category"),
    )

    def __repr__(self) -> str:
        return f"<LearningProgress(user_id={self.user_id}, topic_id={self.topic_id}, mastery={self.mastery_level})>"


class TopicMastery(Base):
    """User mastery of a topic with confidence intervals."""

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
    topic_id: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True,
    )
    topic_name: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )
    category: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True,
    )
    prerequisites: Mapped[List[str]] = mapped_column(
        ARRAY(String),
        default=list,
        nullable=False,
    )
    mastery_threshold: Mapped[float] = mapped_column(
        Float,
        default=0.8,
        nullable=False,
    )
    current_mastery: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )
    confidence: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )
    last_assessed_at: Mapped[Optional[datetime]] = mapped_column(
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

    __table_args__ = (
        UniqueConstraint("user_id", "topic_id", name="uq_topic_mastery_user_topic"),
        Index("ix_topic_mastery_user_category", "user_id", "category"),
    )

    def __repr__(self) -> str:
        return f"<TopicMastery(user_id={self.user_id}, topic_id={self.topic_id}, mastery={self.current_mastery})>"


class PredictionAttempt(Base):
    """User prediction attempts for algorithm outcomes."""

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
    problem_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("problem.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    predicted_complexity: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )
    actual_complexity: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
    )
    predicted_output: Mapped[Optional[dict]] = mapped_column(
        JSONB,
        nullable=True,
    )
    actual_output: Mapped[Optional[dict]] = mapped_column(
        JSONB,
        nullable=True,
    )
    is_correct: Mapped[Optional[bool]] = mapped_column(
        nullable=True,
    )
    confidence: Mapped[float] = mapped_column(
        Float,
        default=0.5,
        nullable=False,
    )
    explanation: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    __table_args__ = (
        Index("ix_prediction_attempt_user_problem", "user_id", "problem_id"),
        Index("ix_prediction_attempt_created", "created_at"),
    )

    def __repr__(self) -> str:
        return f"<PredictionAttempt(user_id={self.user_id}, problem_id={self.problem_id}, correct={self.is_correct})>"


class LearningPath(Base):
    """Curated learning path."""

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    name: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )
    description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    topics: Mapped[List[str]] = mapped_column(
        ARRAY(String),
        default=list,
        nullable=False,
    )
    estimated_hours: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    difficulty: Mapped[str] = mapped_column(
        String(50),
        default="beginner",
        nullable=False,
    )
    is_published: Mapped[bool] = mapped_column(
        default=True,
        nullable=False,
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

    def __repr__(self) -> str:
        return f"<LearningPath(id={self.id}, name={self.name})>"


class LearningPathEnrollment(Base):
    """User enrollment in learning path."""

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
    path_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("learning_path.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    progress: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )
    current_topic_index: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    enrolled_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    completed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    __table_args__ = (
        UniqueConstraint("user_id", "path_id", name="uq_learning_path_enrollment"),
    )

    def __repr__(self) -> str:
        return f"<LearningPathEnrollment(user_id={self.user_id}, path_id={self.path_id}, progress={self.progress})>"