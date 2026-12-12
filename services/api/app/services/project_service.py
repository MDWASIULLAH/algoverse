"""
Project Service
"""
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, delete
from sqlalchemy.orm import selectinload
from uuid import UUID

from app.models.project import Project, ProjectCollaborator, CollaboratorRole
from app.models.user import User
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectFile


async def create_project(
    db: AsyncSession,
    user_id: UUID,
    project_data: ProjectCreate,
) -> Project:
    """Create a new project."""
    project = Project(
        owner_id=user_id,
        name=project_data.name,
        description=project_data.description,
        algorithm_id=project_data.algorithm_id,
        algorithm_name=project_data.algorithm_name,
        language=project_data.language,
        source_code=project_data.source_code,
        input_data=project_data.input_data,
        is_public=project_data.is_public,
        is_template=project_data.is_template,
        tags=project_data.tags,
    )
    db.add(project)
    await db.commit()
    await db.refresh(project)
    return project


async def get_project_with_files(
    db: AsyncSession,
    project_id: UUID,
    user_id: UUID,
) -> Optional[Project]:
    """Get project with access check."""
    result = await db.execute(
        select(Project)
        .where(Project.id == project_id)
        .options(selectinload(Project.collaborators))
    )
    project = result.scalar_one_or_none()

    if not project:
        return None

    # Check access
    if project.owner_id == user_id:
        return project

    # Check collaborator access
    for collab in project.collaborators:
        if collab.user_id == user_id:
            return project

    # Check public access
    if project.is_public:
        return project

    return None


async def update_project(
    db: AsyncSession,
    project_id: UUID,
    user_id: UUID,
    project_data: ProjectUpdate,
) -> Optional[Project]:
    """Update a project."""
    result = await db.execute(
        select(Project)
        .where(Project.id == project_id)
        .options(selectinload(Project.collaborators))
    )
    project = result.scalar_one_or_none()

    if not project:
        return None

    # Check permission (owner or editor)
    if project.owner_id != user_id:
        is_editor = any(
            c.user_id == user_id and c.role in [CollaboratorRole.EDITOR, CollaboratorRole.OWNER]
            for c in project.collaborators
        )
        if not is_editor:
            return None

    update_data = project_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(project, field, value)

    project.updated_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(project)
    return project


async def delete_project(
    db: AsyncSession,
    project_id: UUID,
    user_id: UUID,
) -> bool:
    """Delete a project (owner only)."""
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()

    if not project or project.owner_id != user_id:
        return False

    await db.delete(project)
    await db.commit()
    return True


async def fork_project(
    db: AsyncSession,
    project_id: UUID,
    user_id: UUID,
    name: Optional[str] = None,
) -> Optional[Project]:
    """Fork a project."""
    result = await db.execute(select(Project).where(Project.id == project_id))
    original = result.scalar_one_or_none()

    if not original or (not original.is_public and original.owner_id != user_id):
        return None

    fork = Project(
        owner_id=user_id,
        name=name or f"{original.name} (fork)",
        description=original.description,
        algorithm_id=original.algorithm_id,
        algorithm_name=original.algorithm_name,
        language=original.language,
        source_code=original.source_code,
        input_data=original.input_data,
        is_public=False,
        is_template=False,
        tags=original.tags.copy(),
        forked_from_id=original.id,
    )
    db.add(fork)
    await db.commit()
    await db.refresh(fork)
    return fork


async def add_collaborator(
    db: AsyncSession,
    project_id: UUID,
    user_id: UUID,
    role: str,
    added_by_id: UUID,
) -> Optional[ProjectCollaborator]:
    """Add a collaborator to project."""
    # Check if user exists
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        return None

    # Check if already collaborator
    result = await db.execute(
        select(ProjectCollaborator).where(
            ProjectCollaborator.project_id == project_id,
            ProjectCollaborator.user_id == user_id,
        )
    )
    if result.scalar_one_or_none():
        return None

    collaborator = ProjectCollaborator(
        project_id=project_id,
        user_id=user_id,
        role=CollaboratorRole(role),
        added_by_id=added_by_id,
    )
    db.add(collaborator)
    await db.commit()
    await db.refresh(collaborator)
    return collaborator


async def update_collaborator(
    db: AsyncSession,
    project_id: UUID,
    user_id: UUID,
    role: str,
) -> Optional[ProjectCollaborator]:
    """Update collaborator role."""
    result = await db.execute(
        select(ProjectCollaborator).where(
            ProjectCollaborator.project_id == project_id,
            ProjectCollaborator.user_id == user_id,
        )
    )
    collaborator = result.scalar_one_or_none()

    if not collaborator:
        return None

    collaborator.role = CollaboratorRole(role)
    await db.commit()
    await db.refresh(collaborator)
    return collaborator


async def remove_collaborator(
    db: AsyncSession,
    project_id: UUID,
    user_id: UUID,
) -> bool:
    """Remove a collaborator."""
    result = await db.execute(
        select(ProjectCollaborator).where(
            ProjectCollaborator.project_id == project_id,
            ProjectCollaborator.user_id == user_id,
        )
    )
    collaborator = result.scalar_one_or_none()

    if not collaborator:
        return False

    await db.delete(collaborator)
    await db.commit()
    return True


async def get_collaborators(
    db: AsyncSession,
    project_id: UUID,
) -> List[ProjectCollaborator]:
    """Get all collaborators for a project."""
    result = await db.execute(
        select(ProjectCollaborator)
        .where(ProjectCollaborator.project_id == project_id)
        .options(selectinload(ProjectCollaborator.user))
    )
    return result.scalars().all()


async def get_project_files(
    db: AsyncSession,
    project_id: UUID,
    user_id: UUID,
) -> Optional[Dict[str, Any]]:
    """Get project files for sync."""
    project = await get_project_with_files(db, project_id, user_id)
    if not project:
        return None

    # In a real implementation, this would return a file tree
    # For now, return the main source code
    return {
        "files": [
            {
                "path": "main.py" if project.language == "python" else f"main.{project.language}",
                "content": project.source_code,
                "language": project.language,
            }
        ],
        "revision": "0",  # Would be actual revision ID
    }


async def update_project_files(
    db: AsyncSession,
    project_id: UUID,
    user_id: UUID,
    files: List[ProjectFile],
) -> Optional[Dict[str, Any]]:
    """Update project files."""
    project = await get_project_with_files(db, project_id, user_id)
    if not project:
        return None

    # Check permission
    if project.owner_id != user_id:
        from app.models.project import ProjectCollaborator, CollaboratorRole
        result = await db.execute(
            select(ProjectCollaborator).where(
                ProjectCollaborator.project_id == project_id,
                ProjectCollaborator.user_id == user_id,
                ProjectCollaborator.role.in_([CollaboratorRole.EDITOR, CollaboratorRole.OWNER]),
            )
        )
        if not result.scalar_one_or_none():
            return None

    # Update main file (first file)
    if files:
        project.source_code = files[0].content
        if files[0].language:
            project.language = files[0].language

    project.updated_at = datetime.now(timezone.utc)
    await db.commit()

    return {
        "files": [
            {
                "path": f.path,
                "content": f.content,
                "language": f.language or project.language,
            }
            for f in files
        ],
        "revision": str(uuid.uuid4()),  # Would be actual revision
    }