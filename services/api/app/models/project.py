"""
Project Models
"""
import uuid
from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import String, Text, DateTime, Boolean, ForeignKey, Enum, Index, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB, ARRAY

from app.core.database import Base


class CollaboratorRole(str, Enum):
    """Project collaborator roles."""
    VIEWER = "viewer"
    EDITOR = "editor"
    OWNER = "owner"


class Project(Base):
    """Project model."""

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    name: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )
    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    algorithm_id: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
        index=True,
    )
    algorithm_name: Mapped[Optional[str]] = mapped_column(
        String(200),
        nullable=True,
    )
    language: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="python",
    )
    source_code: Mapped[str] = mapped_column(
        Text,
        default="",
        nullable=False,
    )
    input_data: Mapped[Optional[dict]] = mapped_column(
        JSONB,
        nullable=True,
    )
    is_public: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )
    is_template: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )
    tags: Mapped[List[str]] = mapped_column(
        ARRAY(String),
        default=list,
        nullable=False,
    )
    owner_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("user.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    forked_from_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("project.id", ondelete="SET NULL"),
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
    last_run_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    # Relationships
    owner: Mapped["User"] = relationship(
        "User",
        back_populates="projects",
    )
    collaborators: Mapped[List["ProjectCollaborator"]] = relationship(
        "ProjectCollaborator",
        back_populates="project",
        cascade="all, delete-orphan",
        lazy="dynamic",
    )
    runs: Mapped[List["ExecutionRun"]] = relationship(
        "ExecutionRun",
        back_populates="project",
        lazy="dynamic",
    )
    forks: Mapped[List["Project"]] = relationship(
        "Project",
        backref="forked_from",
        remote_side="Project.id",
    )

    # Indexes
    __table_args__ = (
        Index("ix_project_owner_updated", "owner_id", "updated_at"),
        Index("ix_project_public_updated", "is_public", "updated_at"),
        Index("ix_project_algorithm_language", "algorithm_id", "language"),
    )

    def __repr__(self) -> str:
        return f"<Project(id={self.id}, name={self.name}, owner_id={self.owner_id})>"


class ProjectCollaborator(Base):
    """Project collaborator model."""

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    project_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("project.id", ondelete="CASCADE"),
        nullable=False,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("user.id", ondelete="CASCADE"),
        nullable=False,
    )
    role: Mapped[CollaboratorRole] = mapped_column(
        Enum(CollaboratorRole),
        default=CollaboratorRole.VIEWER,
        nullable=False,
    )
    added_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    added_by_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("user.id", ondelete="SET NULL"),
        nullable=True,
    )

    # Relationships
    project: Mapped["Project"] = relationship(
        "Project",
        back_populates="collaborators",
    )
    user: Mapped["User"] = relationship(
        "User",
        back_populates="collaborations",
    )

    # Indexes
    __table_args__ = (
        Index("ix_project_collaborator_project_user", "project_id", "user_id", unique=True),
        Index("ix_project_collaborator_user_project", "user_id", "project_id"),
    )

    def __repr__(self) -> str:
        return f"<ProjectCollaborator(project_id={self.project_id}, user_id={self.user_id}, role={self.role})>"
