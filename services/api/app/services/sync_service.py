"""
Sync Service - CRDT-style sync with conflict resolution
"""
import json
import hashlib
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from uuid import UUID, uuid4

from app.models.project import Project
from app.models.sync import ProjectRevision, SyncConflict
from app.schemas.sync import Changeset, ChangesetOperation, Conflict, SyncStatus


async def apply_changesets(
    db: AsyncSession,
    project_id: UUID,
    user_id: UUID,
    client_id: str,
    last_known_revision: str,
    changesets: List[Changeset],
) -> Dict[str, Any]:
    """Apply changesets and return remote changes."""
    # Get current project revision
    result = await db.execute(
        select(ProjectRevision)
        .where(ProjectRevision.project_id == project_id)
        .order_by(ProjectRevision.created_at.desc())
        .limit(1)
    )
    latest_revision = result.scalar_one_or_none()

    current_revision = latest_revision.id if latest_revision else "0"

    # If client is up to date, no remote changes
    if last_known_revision == current_revision and not changesets:
        return {
            "current_revision": current_revision,
            "changesets": [],
            "conflicts": [],
        }

    conflicts = []
    applied_revisions = []

    # Apply each changeset
    for changeset in changesets:
        # Check for conflicts
        conflict = await _check_conflict(db, project_id, changeset, current_revision)
        if conflict:
            conflicts.append(conflict)
            continue

        # Apply changeset
        new_revision = await _apply_changeset(db, project_id, user_id, client_id, changeset)
        applied_revisions.append(new_revision)

    # Get remote changesets since client's last known revision
    remote_changesets = await get_revisions_since(db, project_id, last_known_revision, 100)

    # Get snapshot if needed (first sync or large gap)
    snapshot = None
    if not last_known_revision or last_known_revision == "0":
        snapshot = await get_project_snapshot(db, project_id)

    return {
        "current_revision": current_revision,
        "changesets": remote_changesets,
        "conflicts": conflicts,
        "snapshot": snapshot,
    }


async def _check_conflict(
    db: AsyncSession,
    project_id: UUID,
    changeset: Changeset,
    current_revision: str,
) -> Optional[Conflict]:
    """Check if changeset conflicts with current state."""
    # Simple conflict detection: if base_revision doesn't match current
    if changeset.base_revision != current_revision:
        # Fetch the conflicting remote changeset
        result = await db.execute(
            select(ProjectRevision).where(ProjectRevision.id == current_revision)
        )
        remote_revision = result.scalar_one_or_none()

        if remote_revision:
            return Conflict(
                id=str(uuid4()),
                project_id=project_id,
                path="",  # Would be determined from operations
                local_changeset=changeset,
                remote_changeset=Changeset(**remote_revision.changeset),
                conflict_type="content",
                created_at=datetime.now(timezone.utc),
            )
    return None


async def _apply_changeset(
    db: AsyncSession,
    project_id: UUID,
    user_id: UUID,
    client_id: str,
    changeset: Changeset,
) -> ProjectRevision:
    """Apply a changeset to the project."""
    # Get current project
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one()

    # Apply operations to project files (stored in project.source_code or separate table)
    # For simplicity, we'll store the full project state in revisions
    # In production, you'd apply operations to a file tree

    # Create new revision
    revision = ProjectRevision(
        id=str(uuid4()),
        project_id=project_id,
        parent_revision=changeset.base_revision,
        changeset=changeset.model_dump(),
        author_id=user_id,
        created_at=datetime.now(timezone.utc),
        is_synced=True,
    )
    db.add(revision)

    # Update project updated_at
    project.updated_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(revision)
    return revision


async def get_sync_status(
    db: AsyncSession,
    project_id: UUID,
    user_id: UUID,
) -> Dict[str, Any]:
    """Get sync status for a project."""
    # Count pending local changesets (not yet synced)
    result = await db.execute(
        select(func.count(ProjectRevision.id)).where(
            ProjectRevision.project_id == project_id,
            ProjectRevision.is_synced == False,
        )
    )
    pending_changesets = result.scalar() or 0

    # Count unresolved conflicts
    result = await db.execute(
        select(func.count(SyncConflict.id)).where(
            SyncConflict.project_id == project_id,
            SyncConflict.resolved_at.is_(None),
        )
    )
    conflicts_count = result.scalar() or 0

    # Get last sync time
    result = await db.execute(
        select(ProjectRevision.created_at)
        .where(
            ProjectRevision.project_id == project_id,
            ProjectRevision.is_synced == True,
        )
        .order_by(ProjectRevision.created_at.desc())
        .limit(1)
    )
    last_sync = result.scalar_one_or_none()

    return {
        "project_id": project_id,
        "last_sync_at": last_sync,
        "pending_changesets": pending_changesets,
        "conflicts_count": conflicts_count,
        "is_online": True,  # Would be determined by client heartbeat
        "last_error": None,
    }


async def resolve_conflict(
    db: AsyncSession,
    conflict_id: str,
    user_id: UUID,
    resolution: str,
    merged_changeset: Optional[Changeset] = None,
) -> str:
    """Resolve a sync conflict."""
    result = await db.execute(
        select(SyncConflict).where(SyncConflict.id == conflict_id)
    )
    conflict = result.scalar_one_or_none()

    if not conflict:
        raise ValueError("Conflict not found")

    if resolution == "local":
        # Apply local changeset
        await _apply_changeset(db, conflict.project_id, user_id, "server", conflict.local_changeset)
    elif resolution == "remote":
        # Keep remote (already applied)
        pass
    elif resolution == "merged" and merged_changeset:
        await _apply_changeset(db, conflict.project_id, user_id, "server", merged_changeset)

    conflict.resolved_at = datetime.now(timezone.utc)
    conflict.resolution = resolution
    await db.commit()

    # Return new revision
    result = await db.execute(
        select(ProjectRevision)
        .where(ProjectRevision.project_id == conflict.project_id)
        .order_by(ProjectRevision.created_at.desc())
        .limit(1)
    )
    latest = result.scalar_one()
    return latest.id


async def get_project_snapshot(db: AsyncSession, project_id: UUID) -> Dict[str, Any]:
    """Get complete project snapshot."""
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()

    if not project:
        return {}

    # Get latest revision
    result = await db.execute(
        select(ProjectRevision)
        .where(ProjectRevision.project_id == project_id)
        .order_by(ProjectRevision.created_at.desc())
        .limit(1)
    )
    latest_revision = result.scalar_one_or_none()

    return {
        "project_id": project_id,
        "revision": latest_revision.id if latest_revision else "0",
        "files": {
            "main.py": project.source_code,  # Simplified - would be file tree
        },
        "metadata": {
            "name": project.name,
            "description": project.description,
            "language": project.language,
            "algorithm_id": project.algorithm_id,
            "algorithm_name": project.algorithm_name,
            "input_data": project.input_data,
            "tags": project.tags,
        },
    }


async def get_revisions_since(
    db: AsyncSession,
    project_id: UUID,
    since_revision: Optional[str],
    limit: int,
) -> List[Dict[str, Any]]:
    """Get revisions since a given revision."""
    query = select(ProjectRevision).where(ProjectRevision.project_id == project_id)

    if since_revision and since_revision != "0":
        # Get revisions after the given one
        # This is simplified - in practice you'd use a revision graph
        query = query.where(ProjectRevision.created_at > select(ProjectRevision.created_at).where(ProjectRevision.id == since_revision).scalar_subquery())

    query = query.order_by(ProjectRevision.created_at.asc()).limit(limit)
    result = await db.execute(query)
    revisions = result.scalars().all()

    return [
        {
            "id": r.id,
            "parent_revision": r.parent_revision,
            "changeset": r.changeset,
            "author_id": str(r.author_id),
            "created_at": r.created_at.isoformat(),
            "is_synced": r.is_synced,
        }
        for r in revisions
    ]