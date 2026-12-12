"""
Project Endpoints
"""
from datetime import datetime, timezone
from typing import Annotated, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from sqlalchemy.orm import selectinload
from uuid import UUID

from app.core.database import get_db
from app.core.security import get_current_active_user, TokenData, require_role
from app.models.user import User
from app.models.project import Project, ProjectCollaborator, CollaboratorRole
from app.schemas.project import (
    ProjectCreate,
    ProjectUpdate,
    ProjectResponse,
    ProjectListResponse,
    CollaboratorCreate,
    CollaboratorUpdate,
    CollaboratorResponse,
    ForkRequest,
    ProjectFile,
    ProjectFilesResponse,
)
from app.services.project_service import (
    create_project,
    update_project,
    delete_project,
    get_project_with_files,
    fork_project,
    add_collaborator,
    update_collaborator,
    remove_collaborator,
    get_collaborators,
    get_project_files,
    update_project_files,
)

router = APIRouter()


@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_project_endpoint(
    project_data: ProjectCreate,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Create a new project."""
    project = await create_project(db, current_user.sub, project_data)
    return ProjectResponse.model_validate(project)


@router.get("", response_model=ProjectListResponse)
async def list_projects(
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    is_public: Optional[bool] = None,
    tag: Optional[str] = None,
):
    """List projects for current user."""
    query = select(Project).where(
        or_(
            Project.owner_id == current_user.sub,
            Project.id.in_(
                select(ProjectCollaborator.project_id).where(
                    ProjectCollaborator.user_id == current_user.sub
                )
            ),
        )
    )

    if search:
        query = query.where(
            or_(
                Project.name.ilike(f"%{search}%"),
                Project.description.ilike(f"%{search}%"),
            )
        )

    if is_public is not None:
        query = query.where(Project.is_public == is_public)

    if tag:
        query = query.where(Project.tags.contains([tag]))

    # Get total count
    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar()

    # Apply pagination
    query = query.order_by(Project.updated_at.desc()).offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(query)
    projects = result.scalars().all()

    return ProjectListResponse(
        projects=[ProjectResponse.model_validate(p) for p in projects],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/public", response_model=ProjectListResponse)
async def list_public_projects(
    db: Annotated[AsyncSession, Depends(get_db)],
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    tag: Optional[str] = None,
    algorithm_id: Optional[str] = None,
):
    """List public projects."""
    query = select(Project).where(Project.is_public == True)

    if search:
        query = query.where(
            or_(
                Project.name.ilike(f"%{search}%"),
                Project.description.ilike(f"%{search}%"),
            )
        )

    if tag:
        query = query.where(Project.tags.contains([tag]))

    if algorithm_id:
        query = query.where(Project.algorithm_id == algorithm_id)

    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar()

    query = query.order_by(Project.updated_at.desc()).offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(query)
    projects = result.scalars().all()

    return ProjectListResponse(
        projects=[ProjectResponse.model_validate(p) for p in projects],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(
    project_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Get a project by ID."""
    project = await get_project_with_files(db, project_id, current_user.sub)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )
    return ProjectResponse.model_validate(project)


@router.patch("/{project_id}", response_model=ProjectResponse)
async def update_project_endpoint(
    project_id: UUID,
    project_data: ProjectUpdate,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Update a project."""
    project = await update_project(db, project_id, current_user.sub, project_data)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found or access denied",
        )
    return ProjectResponse.model_validate(project)


@router.delete("/{project_id}")
async def delete_project_endpoint(
    project_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Delete a project."""
    success = await delete_project(db, project_id, current_user.sub)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found or access denied",
        )
    return {"message": "Project deleted successfully"}


@router.post("/{project_id}/fork", response_model=ProjectResponse)
async def fork_project_endpoint(
    project_id: UUID,
    fork_data: ForkRequest,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Fork a project."""
    project = await fork_project(db, project_id, current_user.sub, fork_data.name)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found or cannot be forked",
        )
    return ProjectResponse.model_validate(project)


# Collaborators
@router.get("/{project_id}/collaborators", response_model=List[CollaboratorResponse])
async def list_collaborators(
    project_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """List project collaborators."""
    # Verify ownership
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project or project.owner_id != UUID(current_user.sub):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only project owner can manage collaborators",
        )

    collaborators = await get_collaborators(db, project_id)
    return [CollaboratorResponse.model_validate(c) for c in collaborators]


@router.post("/{project_id}/collaborators", response_model=CollaboratorResponse, status_code=status.HTTP_201_CREATED)
async def add_collaborator_endpoint(
    project_id: UUID,
    collaborator_data: CollaboratorCreate,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Add a collaborator to project."""
    # Verify ownership
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project or project.owner_id != UUID(current_user.sub):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only project owner can add collaborators",
        )

    collaborator = await add_collaborator(db, project_id, collaborator_data.user_id, collaborator_data.role, current_user.sub)
    if not collaborator:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User not found or already a collaborator",
        )
    return CollaboratorResponse.model_validate(collaborator)


@router.patch("/{project_id}/collaborators/{user_id}", response_model=CollaboratorResponse)
async def update_collaborator_endpoint(
    project_id: UUID,
    user_id: UUID,
    collaborator_data: CollaboratorUpdate,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Update collaborator role."""
    # Verify ownership
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project or project.owner_id != UUID(current_user.sub):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only project owner can manage collaborators",
        )

    collaborator = await update_collaborator(db, project_id, user_id, collaborator_data.role)
    if not collaborator:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Collaborator not found",
        )
    return CollaboratorResponse.model_validate(collaborator)


@router.delete("/{project_id}/collaborators/{user_id}")
async def remove_collaborator_endpoint(
    project_id: UUID,
    user_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Remove a collaborator."""
    # Verify ownership
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project or project.owner_id != UUID(current_user.sub):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only project owner can manage collaborators",
        )

    success = await remove_collaborator(db, project_id, user_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Collaborator not found",
        )
    return {"message": "Collaborator removed successfully"}


# Files
@router.get("/{project_id}/files", response_model=ProjectFilesResponse)
async def get_files(
    project_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Get project files."""
    files_data = await get_project_files(db, project_id, current_user.sub)
    if not files_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found or access denied",
        )
    return ProjectFilesResponse(**files_data)


@router.put("/{project_id}/files", response_model=ProjectFilesResponse)
async def update_files(
    project_id: UUID,
    files: List[ProjectFile],
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Update project files (replace all)."""
    files_data = await update_project_files(db, project_id, current_user.sub, files)
    if not files_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found or access denied",
        )
    return ProjectFilesResponse(**files_data)