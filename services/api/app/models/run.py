"""
Execution Run Models
"""
import uuid
from datetime import datetime, timezone
from typing import Optional, Dict, Any
from enum import Enum as PyEnum
from sqlalchemy import String, Text, DateTime, Boolean, ForeignKey, Enum, Integer, BigInteger, Index, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB

from app.core.database import Base


class ExecutionStatus(str, PyEnum):
    """Execution run status."""
    PENDING = "pending"
    QUEUED = "queued"
    RUNNING = "running"
    PAUSED = "paused"
    COMPLETED = "completed"
    FAILED = "failed"
    TIMEOUT = "timeout"
    MEMORY_LIMIT = "memory_limit"
    CANCELLED = "cancelled"
    ERROR = "error"


class TriggerType(str, PyEnum):
    """Execution trigger type."""
    MANUAL = "manual"
    SCHEDULED = "scheduled"
    API = "api"
    WEBHOOK = "webhook"
    TEST = "test"


class ExecutionRun(Base):
    """Execution run model."""

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    project_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("project.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("user.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    status: Mapped[ExecutionStatus] = mapped_column(
        Enum(ExecutionStatus),
        default=ExecutionStatus.PENDING,
        nullable=False,
        index=True,
    )
    language: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )
    source_code: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    input_data: Mapped[Optional[dict]] = mapped_column(
        JSONB,
        nullable=True,
    )
    output_data: Mapped[Optional[dict]] = mapped_column(
        JSONB,
        nullable=True,
    )
    error: Mapped[Optional[dict]] = mapped_column(
        JSONB,
        nullable=True,
    )
    trace_id: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
        index=True,
    )
    frame_count: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    max_call_depth: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    peak_memory_bytes: Mapped[int] = mapped_column(
        BigInteger,
        default=0,
        nullable=False,
    )
    cpu_time_ms: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    wall_time_ms: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    triggered_by: Mapped[TriggerType] = mapped_column(
        Enum(TriggerType),
        default=TriggerType.MANUAL,
        nullable=False,
    )
    started_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
    completed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    project: Mapped["Project"] = relationship(
        "Project",
        back_populates="runs",
    )
    user: Mapped["User"] = relationship(
        "User",
        back_populates="runs",
    )
    logs: Mapped[List["RunLog"]] = relationship(
        "RunLog",
        back_populates="run",
        cascade="all, delete-orphan",
        lazy="dynamic",
    )

    # Indexes
    __table_args__ = (
        Index("ix_execution_run_user_created", "user_id", "created_at"),
        Index("ix_execution_run_project_status", "project_id", "status"),
        Index("ix_execution_run_trace_id", "trace_id"),
    )

    def __repr__(self) -> str:
        return f"<ExecutionRun(id={self.id}, project_id={self.project_id}, status={self.status})>"


class RunLog(Base):
    """Execution run log model."""

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    run_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("execution_run.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    level: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )
    message: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    data: Mapped[Optional[dict]] = mapped_column(
        JSONB,
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    run: Mapped["ExecutionRun"] = relationship(
        "ExecutionRun",
        back_populates="logs",
    )

    # Indexes
    __table_args__ = (
        Index("ix_run_log_run_created", "run_id", "created_at"),
    )

    def __repr__(self) -> str:
        return f"<RunLog(run_id={self.run_id}, level={self.level})>"
