"""
Execution Service
"""
import asyncio
import uuid
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload

from app.models.run import ExecutionRun, ExecutionStatus, TriggerType, RunLog
from app.models.trace import Trace
from app.models.project import Project
from app.schemas.execution import ExecutionRunCreate, TraceCreate


async def create_execution_run(
    db: AsyncSession,
    user_id: UUID,
    run_data: ExecutionRunCreate,
) -> ExecutionRun:
    """Create a new execution run."""
    # Verify project access
    result = await db.execute(select(Project).where(Project.id == run_data.project_id))
    project = result.scalar_one_or_none()

    if not project:
        raise ValueError("Project not found")

    if project.owner_id != user_id:
        from app.models.project import ProjectCollaborator, CollaboratorRole
        result = await db.execute(
            select(ProjectCollaborator).where(
                ProjectCollaborator.project_id == run_data.project_id,
                ProjectCollaborator.user_id == user_id,
            )
        )
        if not result.scalar_one_or_none():
            raise ValueError("Access denied")

    run = ExecutionRun(
        project_id=run_data.project_id,
        user_id=user_id,
        status=ExecutionStatus.PENDING,
        language=run_data.language,
        source_code=run_data.source_code,
        input_data=run_data.input_data,
        triggered_by=TriggerType(run_data.triggered_by),
    )
    db.add(run)
    await db.commit()
    await db.refresh(run)
    return run


async def get_execution_run(
    db: AsyncSession,
    run_id: UUID,
    user_id: UUID,
) -> Optional[ExecutionRun]:
    """Get execution run by ID with access check."""
    result = await db.execute(
        select(ExecutionRun)
        .where(ExecutionRun.id == run_id)
        .options(selectinload(ExecutionRun.project))
    )
    run = result.scalar_one_or_none()

    if not run:
        return None

    if run.user_id != user_id and run.project.owner_id != user_id:
        from app.models.project import ProjectCollaborator
        result = await db.execute(
            select(ProjectCollaborator).where(
                ProjectCollaborator.project_id == run.project_id,
                ProjectCollaborator.user_id == user_id,
            )
        )
        if not result.scalar_one_or_none():
            return None

    return run


async def cancel_execution_run(
    db: AsyncSession,
    run_id: UUID,
    user_id: UUID,
) -> bool:
    """Cancel a running execution."""
    run = await get_execution_run(db, run_id, user_id)
    if not run:
        return False

    if run.status not in [ExecutionStatus.PENDING, ExecutionStatus.QUEUED, ExecutionStatus.RUNNING]:
        return False

    run.status = ExecutionStatus.CANCELLED
    run.completed_at = datetime.now(timezone.utc)
    await db.commit()

    # TODO: Send cancellation signal to execution worker
    return True


async def list_execution_runs(
    db: AsyncSession,
    user_id: UUID,
    page: int = 1,
    page_size: int = 20,
    project_id: Optional[UUID] = None,
    status: Optional[str] = None,
) -> Tuple[List[ExecutionRun], int]:
    """List execution runs for user."""
    query = select(ExecutionRun).where(ExecutionRun.user_id == user_id)

    if project_id:
        query = query.where(ExecutionRun.project_id == project_id)

    if status:
        query = query.where(ExecutionRun.status == ExecutionStatus(status))

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar()

    # Apply pagination
    query = query.order_by(ExecutionRun.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(query)
    runs = result.scalars().all()

    return list(runs), total


async def submit_trace(
    db: AsyncSession,
    trace_data: TraceCreate,
) -> Trace:
    """Submit a trace from execution worker."""
    trace = Trace(
        trace_id=trace_data.trace_id,
        run_id=trace_data.run_id,
        name=trace_data.name,
        algorithm_name=trace_data.algorithm_name,
        algorithm_category=trace_data.algorithm_category,
        time_complexity=trace_data.time_complexity,
        space_complexity=trace_data.space_complexity,
        language=trace_data.language,
        language_version=trace_data.language_version,
        source_code=trace_data.source_code,
        input_data=trace_data.input_data,
        config=trace_data.config,
        environment=trace_data.environment,
        frame_count=trace_data.frame_count,
        total_duration_ns=trace_data.total_duration_ns,
        peak_memory_bytes=trace_data.peak_memory_bytes,
        max_call_depth=trace_data.max_call_depth,
        tags=trace_data.tags,
        file_path=trace_data.file_path,
        file_size=trace_data.file_size,
        checksum=trace_data.checksum,
        completed_at=datetime.now(timezone.utc),
    )
    db.add(trace)

    # Update run with trace info
    result = await db.execute(select(ExecutionRun).where(ExecutionRun.id == trace_data.run_id))
    run = result.scalar_one_or_none()
    if run:
        run.trace_id = trace_data.trace_id
        run.frame_count = trace_data.frame_count
        run.max_call_depth = trace_data.max_call_depth
        run.peak_memory_bytes = trace_data.peak_memory_bytes
        run.status = ExecutionStatus.COMPLETED
        run.completed_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(trace)
    return trace


async def get_trace(
    db: AsyncSession,
    trace_id: UUID,
    user_id: UUID,
) -> Optional[Trace]:
    """Get trace by ID with access check."""
    result = await db.execute(
        select(Trace)
        .where(Trace.id == trace_id)
        .options(selectinload(Trace.frames), selectinload(Trace.events))
    )
    trace = result.scalar_one_or_none()

    if not trace:
        return None

    # Check access via run
    run_result = await db.execute(select(ExecutionRun).where(ExecutionRun.id == trace.run_id))
    run = run_result.scalar_one_or_none()

    if not run or (run.user_id != user_id and run.project.owner_id != user_id):
        from app.models.project import ProjectCollaborator
        result = await db.execute(
            select(ProjectCollaborator).where(
                ProjectCollaborator.project_id == run.project_id,
                ProjectCollaborator.user_id == user_id,
            )
        )
        if not result.scalar_one_or_none():
            return None

    return trace


async def list_traces(
    db: AsyncSession,
    user_id: UUID,
    page: int = 1,
    page_size: int = 20,
    algorithm_category: Optional[str] = None,
    language: Optional[str] = None,
) -> Tuple[List[Trace], int]:
    """List traces for user."""
    # Get traces via user's runs
    query = (
        select(Trace)
        .join(ExecutionRun, Trace.run_id == ExecutionRun.id)
        .where(ExecutionRun.user_id == user_id)
    )

    if algorithm_category:
        query = query.where(Trace.algorithm_category == algorithm_category)

    if language:
        query = query.where(Trace.language == language)

    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar()

    query = query.order_by(Trace.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(query)
    traces = result.scalars().all()

    return list(traces), total


async def run_code_in_sandbox(
    source_code: str,
    language: str,
    input_data: Optional[Dict[str, Any]] = None,
    time_limit_ms: Optional[int] = None,
    memory_limit_mb: Optional[int] = None,
    run_id: Optional[str] = None,
) -> Dict[str, Any]:
    """Run code in isolated sandbox."""
    # This would integrate with the execution orchestrator
    # For now, return a mock response
    return {
        "output": {"result": "Hello, World!"},
        "error": None,
        "execution_time_ms": 42,
        "memory_used_mb": 10,
        "stdout": "Hello, World!\\n",
        "stderr": "",
    }