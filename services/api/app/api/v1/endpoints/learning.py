"""
Learning & Analytics Endpoints
"""
from datetime import datetime, timezone
from typing import Annotated, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from uuid import UUID

from app.core.database import get_db
from app.core.security import get_current_active_user, TokenData
from app.models.learning import LearningProgress, TopicMastery, PredictionAttempt
from app.schemas.learning import (
    LearningProgressCreate,
    LearningProgressUpdate,
    LearningProgressResponse,
    TopicMasteryResponse,
    PredictionAttemptCreate,
    PredictionAttemptResponse,
    AnalyticsOverview,
    LearningPathResponse,
)
from app.services.learning_service import (
    update_learning_progress,
    get_learning_progress,
    get_topic_mastery,
    record_prediction_attempt,
    get_prediction_attempts,
    get_analytics_overview,
    get_learning_paths,
    enroll_in_learning_path,
)

router = APIRouter()


@router.get("/progress", response_model=List[LearningProgressResponse])
async def get_progress(
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    topic_id: Optional[str] = None,
):
    """Get learning progress for current user."""
    progress = await get_learning_progress(db, current_user.sub, topic_id)
    return [LearningProgressResponse.model_validate(p) for p in progress]


@router.post("/progress", response_model=LearningProgressResponse)
async def update_progress(
    progress_data: LearningProgressCreate,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Update learning progress."""
    progress = await update_learning_progress(db, current_user.sub, progress_data)
    return LearningProgressResponse.model_validate(progress)


@router.patch("/progress/{progress_id}", response_model=LearningProgressResponse)
async def patch_progress(
    progress_id: UUID,
    progress_data: LearningProgressUpdate,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Patch learning progress."""
    progress = await update_learning_progress(db, current_user.sub, progress_data, progress_id)
    if not progress:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Progress not found",
        )
    return LearningProgressResponse.model_validate(progress)


@router.get("/mastery", response_model=List[TopicMasteryResponse])
async def get_mastery(
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    category: Optional[str] = None,
):
    """Get topic mastery for current user."""
    mastery = await get_topic_mastery(db, current_user.sub, category)
    return [TopicMasteryResponse.model_validate(m) for m in mastery]


@router.post("/predictions", response_model=PredictionAttemptResponse)
async def create_prediction(
    prediction_data: PredictionAttemptCreate,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Record a prediction attempt."""
    attempt = await record_prediction_attempt(db, current_user.sub, prediction_data)
    return PredictionAttemptResponse.model_validate(attempt)


@router.get("/predictions", response_model=List[PredictionAttemptResponse])
async def list_predictions(
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    problem_id: Optional[UUID] = None,
    limit: int = Query(50, ge=1, le=200),
):
    """List prediction attempts."""
    attempts = await get_prediction_attempts(db, current_user.sub, problem_id, limit)
    return [PredictionAttemptResponse.model_validate(a) for a in attempts]


@router.get("/analytics", response_model=AnalyticsOverview)
async def get_analytics(
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Get analytics overview for current user."""
    analytics = await get_analytics_overview(db, current_user.sub)
    return AnalyticsOverview(**analytics)


@router.get("/paths", response_model=List[LearningPathResponse])
async def list_learning_paths(
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """List available learning paths."""
    paths = await get_learning_paths(db, current_user.sub)
    return [LearningPathResponse.model_validate(p) for p in paths]


@router.post("/paths/{path_id}/enroll")
async def enroll_path(
    path_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Enroll in a learning path."""
    success = await enroll_in_learning_path(db, current_user.sub, path_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Learning path not found",
        )
    return {"message": "Enrolled successfully"}