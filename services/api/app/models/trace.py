"""
Trace Models
"""
import uuid
from datetime import datetime, timezone
from typing import Optional, Dict, Any, List
from sqlalchemy import String, Text, DateTime, Boolean, ForeignKey, Integer, BigInteger, Index, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB, ARRAY

from app.core.database import Base


class Trace(Base):
    """Trace model."""

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    trace_id: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        nullable=False,
        index=True,
    )
    run_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("execution_run.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )
    algorithm_name: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )
    algorithm_category: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )
    time_complexity: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )
    space_complexity: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )
    language: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )
    language_version: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )
    source_code: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    input_data: Mapped[dict] = mapped_column(
        JSONB,
        nullable=False,
    )
    config: Mapped[dict] = mapped_column(
        JSONB,
        nullable=False,
    )
    environment: Mapped[dict] = mapped_column(
        JSONB,
        nullable=False,
    )
    frame_count: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    total_duration_ns: Mapped[int] = mapped_column(
        BigInteger,
        default=0,
        nullable=False,
    )
    peak_memory_bytes: Mapped[int] = mapped_column(
        BigInteger,
        default=0,
        nullable=False,
    )
    max_call_depth: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    tags: Mapped[List[str]] = mapped_column(
        ARRAY(String),
        default=list,
        nullable=False,
    )
    file_path: Mapped[Optional[str]] = mapped_column(
        String(500),
        nullable=True,
    )
    file_size: Mapped[Optional[int]] = mapped_column(
        BigInteger,
        nullable=True,
    )
    checksum: Mapped[Optional[str]] = mapped_column(
        String(64),
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    completed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    # Relationships
    frames: Mapped[List["TraceFrame"]] = relationship(
        "TraceFrame",
        back_populates="trace",
        cascade="all, delete-orphan",
        lazy="dynamic",
        order_by="TraceFrame.frame_id",
    )
    events: Mapped[List["TraceEvent"]] = relationship(
        "TraceEvent",
        back_populates="trace",
        cascade="all, delete-orphan",
        lazy="dynamic",
        order_by="TraceEvent.frame_id",
    )

    # Indexes
    __table_args__ = (
        Index("ix_trace_run_id", "run_id"),
        Index("ix_trace_algorithm_language", "algorithm_category", "language"),
        Index("ix_trace_created_at", "created_at"),
    )

    def __repr__(self) -> str:
        return f"<Trace(trace_id={self.trace_id}, name={self.name})>"


class TraceFrame(Base):
    """Trace frame model."""

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    trace_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("trace.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    frame_id: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )
    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )
    relative_time_ns: Mapped[int] = mapped_column(
        BigInteger,
        nullable=False,
    )
    location_file: Mapped[str] = mapped_column(
        String(500),
        nullable=False,
    )
    location_line: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )
    location_column: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )
    location_function: Mapped[Optional[str]] = mapped_column(
        String(200),
        nullable=True,
    )
    call_stack: Mapped[List[dict]] = mapped_column(
        JSONB,
        default=list,
        nullable=False,
    )
    variables: Mapped[dict] = mapped_column(
        JSONB,
        default=dict,
        nullable=False,
    )
    highlights: Mapped[dict] = mapped_column(
        JSONB,
        default=dict,
        nullable=False,
    )
    metrics: Mapped[dict] = mapped_column(
        JSONB,
        default=dict,
        nullable=False,
    )

    # Relationships
    trace: Mapped["Trace"] = relationship(
        "Trace",
        back_populates="frames",
    )

    # Indexes
    __table_args__ = (
        Index("ix_trace_frame_trace_frame", "trace_id", "frame_id", unique=True),
        Index("ix_trace_frame_timestamp", "trace_id", "timestamp"),
    )

    def __repr__(self) -> str:
        return f"<TraceFrame(trace_id={self.trace_id}, frame_id={self.frame_id})>"


class TraceEvent(Base):
    """Trace event model."""

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    trace_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("trace.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    frame_id: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )
    event_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )
    timestamp_ns: Mapped[int] = mapped_column(
        BigInteger,
        nullable=False,
    )
    wall_time: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )
    data: Mapped[dict] = mapped_column(
        JSONB,
        default=dict,
        nullable=False,
    )

    # Relationships
    trace: Mapped["Trace"] = relationship(
        "Trace",
        back_populates="events",
    )

    # Indexes
    __table_args__ = (
        Index("ix_trace_event_trace_frame", "trace_id", "frame_id"),
        Index("ix_trace_event_type", "event_type"),
    )

    def __repr__(self) -> str:
        return f"<TraceEvent(trace_id={self.trace_id}, frame_id={self.frame_id}, type={self.event_type})>"
