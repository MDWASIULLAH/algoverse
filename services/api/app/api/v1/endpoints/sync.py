"""
Sync Endpoints
"""
from datetime import datetime, timezone
from typing import Annotated, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from uuid import UUID

from app.core.database import get_db
from app.core.security import get_current_active_user, TokenData
from app.models.user import User
from app.models.project import Project
from app.schemas.sync import (
    SyncRequest,
    SyncResponse,
    SyncStatus,
    ConflictResolution,
    Changeset,
    Conflict,
)
from app.services.sync_service import (
    apply_changesets,
    get_sync_status,
    resolve_conflict,
    get_project_snapshot,
    get_revisions_since,
)

router = APIRouter()


@router.post("/sync", response_model=SyncResponse)
async def sync_project(
    request: SyncRequest,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Push local changes and pull remote changes."""
    # Verify project access
    result = await db.execute(
        select(Project).where(
            Project.id == request.project_id,
            Project.owner_id == current_user.sub,
        )
    )
    project = result.scalar_one_or_none()

    if not project:
        # Check collaborator access
        from app.models.project import ProjectCollaborator, CollaboratorRole
        result = await db.execute(
            select(ProjectCollaborator).where(
                ProjectCollaborator.project_id == request.project_id,
                ProjectCollaborator.user_id == current_user.sub,
                ProjectCollaborator.role.in_([CollaboratorRole.EDITOR, CollaboratorRole.OWNER]),
            )
        )
        if not result.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Project not found or access denied",
            )

    # Apply changesets and get remote changes
    sync_result = await apply_changesets(
        db,
        request.project_id,
        current_user.sub,
        request.client_id,
        request.last_known_revision,
        request.changesets,
    )

    return SyncResponse(
        project_id=request.project_id,
        current_revision=sync_result["current_revision"],
        changesets=sync_result["changesets"],
        conflicts=sync_result["conflicts"],
        snapshot=sync_result.get("snapshot"),
    )


@router.get("/sync/status", response_model=SyncStatus)
async def get_sync_status_endpoint(
    project_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Get sync status for a project."""
    # Verify project access
    result = await db.execute(
        select(Project).where(Project.id == project_id)
    )
    project = result.scalar_one_or_none()

    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    # Check access
    if project.owner_id != UUID(current_user.sub):
        from app.models.project import ProjectCollaborator, CollaboratorRole
        result = await db.execute(
            select(ProjectCollaborator).where(
                ProjectCollaborator.project_id == project_id,
                ProjectCollaborator.user_id == current_user.sub,
            )
        )
        if not result.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied",
            )

    status_data = await get_sync_status(db, project_id, current_user.sub)
    return SyncStatus(**status_data)


@router.post("/sync/conflicts", response_model=dict)
async def resolve_conflict_endpoint(
    resolution: ConflictResolution,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Resolve a sync conflict."""
    result = await resolve_conflict(
        db,
        resolution.conflict_id,
        current_user.sub,
        resolution.resolution,
        resolution.merged_changeset,
    )
    return {"success": True, "revision": result}


@router.get("/sync/snapshot")
async def get_snapshot(
    project_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Get full project snapshot for initial sync."""
    # Verify access
    result = await db.execute(
        select(Project).where(Project.id == project_id)
    )
    project = result.scalar_one_or_none()

    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    if project.owner_id != UUID(current_user.sub):
        from app.models.project import ProjectCollaborator, CollaboratorRole
        result = await db.execute(
            select(ProjectCollaborator).where(
                ProjectCollaborator.project_id == project_id,
                ProjectCollaborator.user_id == current_user.sub,
            )
        )
        if not result.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied",
            )

    snapshot = await get_project_snapshot(db, project_id)
    return snapshot


@router.get("/sync/revisions")
async def get_revisions(
    project_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    since_revision: Optional[str] = None,
    limit: int = 100,
):
    """Get revisions since a given revision."""
    # Verify access
    result = await db.execute(
        select(Project).where(Project.id == project_id)
    )
    project = result.scalar_one_or_none()

    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    if project.owner_id != UUID(current_user.sub):
        from app.models.project import ProjectCollaborator, CollaboratorRole
        result = await db.execute(
            select(ProjectCollaborator).where(
                ProjectCollaborator.project_id == project_id,
                ProjectCollaborator.user_id == current_user.sub,
            )
        )
        if not result.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied",
            )

    revisions = await get_revisions_since(db, project_id, since_revision, limit)
    return {"revisions": revisions}