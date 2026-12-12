"""
Execution Endpoints
"""
from datetime import datetime, timezone
from typing import Annotated, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from uuid import UUID

from app.core.database import get_db
from app.core.security import get_current_active_user, TokenData
from app.models.run import ExecutionRun, ExecutionStatus, TriggerType, RunLog
from app.models.trace import Trace
from app.schemas.execution import (
    ExecutionRunCreate,
    ExecutionRunUpdate,
    ExecutionRunResponse,
    ExecutionRunListResponse,
    ExecutionCancelRequest,
    TraceCreate,
    TraceResponse,
    TraceListResponse,
    RunCodeRequest,
    RunCodeResponse,
)
from app.services.execution_service import (
    create_execution_run,
    get_execution_run,
    cancel_execution_run,
    list_execution_runs,
    submit_trace,
    get_trace,
    list_traces,
    run_code_in_sandbox,
)

router = APIRouter()


@router.post("/run", response_model=ExecutionRunResponse, status_code=status.HTTP_201_CREATED)
async def execute_code(
    run_data: ExecutionRunCreate,
    background_tasks: BackgroundTasks,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Execute code and return run ID."""
    run = await create_execution_run(db, current_user.sub, run_data)
    # Queue execution in background
    background_tasks.add_task(run_code_in_sandbox, str(run.id))
    return ExecutionRunResponse.model_validate(run)


@router.post("/run-code", response_model=RunCodeResponse)
async def run_code(
    run_request: RunCodeRequest,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
):
    """Run code in sandbox without creating a project run (for testing)."""
    result = await run_code_in_sandbox(
        source_code=run_request.source_code,
        language=run_request.language,
        input_data=run_request.input_data,
        time_limit_ms=run_request.time_limit_ms,
        memory_limit_mb=run_request.memory_limit_mb,
    )
    return RunCodeResponse(**result)


@router.get("/runs", response_model=ExecutionRunListResponse)
async def list_runs(
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    project_id: Optional[UUID] = None,
    status: Optional[str] = None,
):
    """List execution runs for current user."""
    runs, total = await list_execution_runs(
        db,
        current_user.sub,
        page=page,
        page_size=page_size,
        project_id=project_id,
        status=status,
    )
    return ExecutionRunListResponse(
        runs=[ExecutionRunResponse.model_validate(r) for r in runs],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/runs/{run_id}", response_model=ExecutionRunResponse)
async def get_run(
    run_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Get execution run by ID."""
    run = await get_execution_run(db, run_id, current_user.sub)
    if not run:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Execution run not found",
        )
    return ExecutionRunResponse.model_validate(run)


@router.post("/runs/{run_id}/cancel")
async def cancel_run(
    run_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Cancel a running execution."""
    success = await cancel_execution_run(db, run_id, current_user.sub)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Execution run not found or cannot be cancelled",
        )
    return {"message": "Execution cancelled"}


@router.get("/runs/{run_id}/logs")
async def get_run_logs(
    run_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    limit: int = Query(100, ge=1, le=1000),
):
    """Get execution run logs."""
    run = await get_execution_run(db, run_id, current_user.sub)
    if not run:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Execution run not found",
        )

    result = await db.execute(
        select(RunLog)
        .where(RunLog.run_id == run_id)
        .order_by(RunLog.created_at.desc())
        .limit(limit)
    )
    logs = result.scalars().all()

    return [
        {
            "id": str(log.id),
            "level": log.level,
            "message": log.message,
            "data": log.data,
            "created_at": log.created_at.isoformat(),
        }
        for log in logs
    ]


# Traces
@router.post("/traces", response_model=TraceResponse, status_code=status.HTTP_201_CREATED)
async def submit_trace_endpoint(
    trace_data: TraceCreate,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Submit a trace from execution worker."""
    trace = await submit_trace(db, trace_data)
    return TraceResponse.model_validate(trace)


@router.get("/traces", response_model=TraceListResponse)
async def list_traces_endpoint(
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    algorithm_category: Optional[str] = None,
    language: Optional[str] = None,
):
    """List traces for current user."""
    traces, total = await list_traces(
        db,
        current_user.sub,
        page=page,
        page_size=page_size,
        algorithm_category=algorithm_category,
        language=language,
    )
    return TraceListResponse(
        traces=[TraceResponse.model_validate(t) for t in traces],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/traces/{trace_id}", response_model=TraceResponse)
async def get_trace_endpoint(
    trace_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Get trace by ID."""
    trace = await get_trace(db, trace_id, current_user.sub)
    if not trace:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Trace not found",
        )
    return TraceResponse.model_validate(trace)


@router.get("/traces/{trace_id}/frames")
async def get_trace_frames(
    trace_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    start_frame: int = Query(0, ge=0),
    end_frame: Optional[int] = None,
):
    """Get trace frames for visualization."""
    trace = await get_trace(db, trace_id, current_user.sub)
    if not trace:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Trace not found",
        )

    from app.models.trace import TraceFrame
    query = select(TraceFrame).where(TraceFrame.trace_id == trace_id)
    if end_frame is not None:
        query = query.where(TraceFrame.frame_id.between(start_frame, end_frame))
    else:
        query = query.where(TraceFrame.frame_id >= start_frame)
    query = query.order_by(TraceFrame.frame_id).limit(1000)

    result = await db.execute(query)
    frames = result.scalars().all()

    return [
        {
            "frame_id": f.frame_id,
            "timestamp": f.timestamp.isoformat(),
            "relative_time_ns": f.relative_time_ns,
            "location_file": f.location_file,
            "location_line": f.location_line,
            "location_column": f.location_column,
            "location_function": f.location_function,
            "call_stack": f.call_stack,
            "variables": f.variables,
            "highlights": f.highlights,
            "metrics": f.metrics,
        }
        for f in frames
    ]


@router.get("/traces/{trace_id}/events")
async def get_trace_events(
    trace_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    event_types: Optional[List[str]] = Query(None),
):
    """Get trace events."""
    trace = await get_trace(db, trace_id, current_user.sub)
    if not trace:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Trace not found",
        )

    from app.models.trace import TraceEvent
    query = select(TraceEvent).where(TraceEvent.trace_id == trace_id)
    if event_types:
        query = query.where(TraceEvent.event_type.in_(event_types))
    query = query.order_by(TraceEvent.timestamp_ns).limit(5000)

    result = await db.execute(query)
    events = result.scalars().all()

    return [
        {
            "frame_id": e.frame_id,
            "event_type": e.event_type,
            "timestamp_ns": e.timestamp_ns,
            "wall_time": e.wall_time.isoformat(),
            "data": e.data,
        }
        for e in events
    ]