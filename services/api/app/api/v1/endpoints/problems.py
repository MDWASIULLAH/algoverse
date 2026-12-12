"""
Problems & Challenges Endpoints
"""
from datetime import datetime, timezone
from typing import Annotated, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from uuid import UUID

from app.core.database import get_db
from app.core.security import get_current_active_user, TokenData, require_role
from app.models.problems import Problem, TestCase, Submission
from app.schemas.problems import (
    ProblemCreate,
    ProblemUpdate,
    ProblemResponse,
    ProblemListResponse,
    TestCaseCreate,
    TestCaseUpdate,
    TestCaseResponse,
    SubmissionCreate,
    SubmissionResponse,
    SubmissionListResponse,
    RunCodeRequest,
    RunCodeResponse,
)
from app.services.problems_service import (
    create_problem,
    update_problem,
    delete_problem,
    get_problem,
    list_problems,
    submit_solution,
    run_code_against_tests,
    get_submission,
    list_submissions,
)

router = APIRouter()


@router.post("", response_model=ProblemResponse, status_code=status.HTTP_201_CREATED)
async def create_problem_endpoint(
    problem_data: ProblemCreate,
    current_user: Annotated[TokenData, Depends(require_role("admin", "instructor"))],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Create a new problem (admin/instructor only)."""
    problem = await create_problem(db, current_user.sub, problem_data)
    return ProblemResponse.model_validate(problem)


@router.get("", response_model=ProblemListResponse)
async def list_problems_endpoint(
    db: Annotated[AsyncSession, Depends(get_db)],
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    difficulty: Optional[str] = None,
    category: Optional[str] = None,
    tag: Optional[str] = None,
    search: Optional[str] = None,
    is_published: bool = True,
):
    """List published problems."""
    problems, total = await list_problems(
        db,
        page=page,
        page_size=page_size,
        difficulty=difficulty,
        category=category,
        tag=tag,
        search=search,
        is_published=is_published,
    )
    return ProblemListResponse(
        problems=[ProblemResponse.model_validate(p) for p in problems],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{problem_id}", response_model=ProblemResponse)
async def get_problem_endpoint(
    problem_id: UUID,
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Get problem by ID."""
    problem = await get_problem(db, problem_id)
    if not problem:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Problem not found",
        )
    # Hide test cases and solution for non-admin users
    # This would be handled by the schema or service
    return ProblemResponse.model_validate(problem)


@router.patch("/{problem_id}", response_model=ProblemResponse)
async def update_problem_endpoint(
    problem_id: UUID,
    problem_data: ProblemUpdate,
    current_user: Annotated[TokenData, Depends(require_role("admin", "instructor"))],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Update a problem (admin/instructor only)."""
    problem = await update_problem(db, problem_id, problem_data)
    if not problem:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Problem not found",
        )
    return ProblemResponse.model_validate(problem)


@router.delete("/{problem_id}")
async def delete_problem_endpoint(
    problem_id: UUID,
    current_user: Annotated[TokenData, Depends(require_role("admin"))],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Delete a problem (admin only)."""
    success = await delete_problem(db, problem_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Problem not found",
        )
    return {"message": "Problem deleted successfully"}


@router.post("/{problem_id}/submit", response_model=SubmissionResponse)
async def submit_problem(
    problem_id: UUID,
    submission_data: SubmissionCreate,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Submit a solution for a problem."""
    submission = await submit_solution(db, current_user.sub, problem_id, submission_data)
    return SubmissionResponse.model_validate(submission)


@router.post("/{problem_id}/run", response_model=RunCodeResponse)
async def run_problem_code(
    problem_id: UUID,
    run_request: RunCodeRequest,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Run code against problem's test cases (hidden tests excluded)."""
    result = await run_code_against_tests(db, problem_id, run_request)
    return RunCodeResponse(**result)


@router.get("/{problem_id}/submissions", response_model=SubmissionListResponse)
async def list_problem_submissions(
    problem_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    """List submissions for a problem by current user."""
    submissions, total = await list_submissions(db, current_user.sub, problem_id, page, page_size)
    return SubmissionListResponse(
        submissions=[SubmissionResponse.model_validate(s) for s in submissions],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/submissions/{submission_id}", response_model=SubmissionResponse)
async def get_submission_endpoint(
    submission_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Get submission by ID."""
    submission = await get_submission(db, submission_id, current_user.sub)
    if not submission:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Submission not found",
        )
    return SubmissionResponse.model_validate(submission)