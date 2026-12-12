"""
Sync Schemas
"""
from datetime import datetime
from typing import Optional, List, Dict, Any, Literal
from pydantic import BaseModel, Field, ConfigDict
from uuid import UUID


class ChangesetOperation(BaseModel):
    """Single operation in a changeset."""
    op: Literal["create", "update", "delete", "move"]
    path: str
    value: Optional[Dict[str, Any]] = None
    old_value: Optional[Dict[str, Any]] = None
    revision_id: str


class Changeset(BaseModel):
    """Changeset for sync."""
    model_config = ConfigDict(populate_by_name=True)

    id: str = Field(..., alias="id")
    project_id: UUID
    user_id: UUID
    base_revision: str
    operations: List[ChangesetOperation]
    timestamp: datetime
    client_id: str


class Conflict(BaseModel):
    """Sync conflict."""
    model_config = ConfigDict(populate_by_name=True)

    id: str
    project_id: UUID
    path: str
    local_changeset: Changeset
    remote_changeset: Changeset
    conflict_type: Literal["content", "delete_modify", "move_modify", "create_create"]
    created_at: datetime


class ConflictResolution(BaseModel):
    """Conflict resolution."""
    conflict_id: str
    resolution: Literal["local", "remote", "merged"]
    merged_changeset: Optional[Changeset] = None


class SyncRequest(BaseModel):
    """Sync request."""
    project_id: UUID
    client_id: str
    last_known_revision: str
    changesets: List[Changeset]


class SyncResponse(BaseModel):
    """Sync response."""
    project_id: UUID
    current_revision: str
    changesets: List[Changeset]
    conflicts: List[Conflict]
    snapshot: Optional[Dict[str, Any]] = None


class SyncStatus(BaseModel):
    """Sync status."""
    project_id: UUID
    last_sync_at: Optional[datetime]
    pending_changesets: int
    conflicts_count: int
    is_online: bool
    last_error: Optional[str] = None


class Revision(BaseModel):
    """Project revision."""
    model_config = ConfigDict(populate_by_name=True)

    id: str
    project_id: UUID
    parent_revision: Optional[str]
    changeset: Changeset
    author_id: UUID
    created_at: datetime
    is_synced: bool


class ProjectSnapshot(BaseModel):
    """Complete project snapshot for initial sync."""
    project_id: UUID
    revision: str
    files: Dict[str, str]
    metadata: Dict[str, Any]