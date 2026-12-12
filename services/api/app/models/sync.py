"""
Sync Models
"""
import uuid
from datetime import datetime, timezone
from typing import Optional, Dict, Any
from sqlalchemy import String, Text, DateTime, ForeignKey, Index, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB

from app.core.database import Base


class ProjectRevision(Base):
    """Project revision for sync."""

    id: Mapped[str] = mapped_column(
        String(64),
        primary_key=True,
    )
    project_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("project.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    parent_revision: Mapped[Optional[str]] = mapped_column(
        String(64),
        nullable=True,
    )
    changeset: Mapped[Dict[str, Any]] = mapped_column(
        JSONB,
        nullable=False,
    )
    author_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("user.id", ondelete="SET NULL"),
        nullable=False,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    is_synced: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    __table_args__ = (
        Index("ix_project_revision_project_created", "project_id", "created_at"),
        Index("ix_project_revision_parent", "parent_revision"),
    )

    def __repr__(self) -> str:
        return f"<ProjectRevision(id={self.id}, project_id={self.project_id})>"


class SyncConflict(Base):
    """Sync conflict."""

    id: Mapped[str] = mapped_column(
        String(64),
        primary_key=True,
    )
    project_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("project.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    path: Mapped[str] = mapped_column(
        String(500),
        nullable=False,
    )
    local_changeset: Mapped[Dict[str, Any]] = mapped_column(
        JSONB,
        nullable=False,
    )
    remote_changeset: Mapped[Dict[str, Any]] = mapped_column(
        JSONB,
        nullable=False,
    )
    conflict_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )
    resolution: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True,
    )
    resolved_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    __table_args__ = (
        Index("ix_sync_conflict_project_resolved", "project_id", "resolved_at"),
    )

    def __repr__(self) -> str:
        return f"<SyncConflict(id={self.id}, project_id={self.project_id}, type={self.conflict_type})>"