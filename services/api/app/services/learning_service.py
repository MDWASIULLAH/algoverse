"""
Learning Service
"""
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from uuid import UUID

from app.models.learning import LearningProgress, TopicMastery, PredictionAttempt, LearningPath, LearningPathEnrollment
from app.schemas.learning import LearningProgressCreate, LearningProgressUpdate, PredictionAttemptCreate


async def update_learning_progress(
    db: AsyncSession,
    user_id: UUID,
    progress_data: LearningProgressCreate,
    progress_id: Optional[UUID] = None,
) -> LearningProgress:
    """Update or create learning progress."""
    if progress_id:
        result = await db.execute(
            select(LearningProgress).where(
                LearningProgress.id == progress_id,
                LearningProgress.user_id == user_id,
            )
        )
        progress = result.scalar_one_or_none()
    else:
        result = await db.execute(
            select(LearningProgress).where(
                LearningProgress.user_id == user_id,
                LearningProgress.topic_id == progress_data.topic_id,
            )
        )
        progress = result.scalar_one_or_none()

    if progress:
        # Update existing
        progress.mastery_level = progress_data.mastery_level
        progress.time_spent_seconds += progress_data.time_spent_seconds
        progress.problems_solved += progress_data.problems_solved
        progress.problems_attempted += progress_data.problems_attempted
        progress.last_activity_at = progress_data.last_activity_at or datetime.now(timezone.utc)
        progress.updated_at = datetime.now(timezone.utc)
    else:
        # Create new
        progress = LearningProgress(
            user_id=user_id,
            topic_id=progress_data.topic_id,
            topic_name=progress_data.topic_name,
            category=progress_data.category,
            mastery_level=progress_data.mastery_level,
            time_spent_seconds=progress_data.time_spent_seconds,
            problems_solved=progress_data.problems_solved,
            problems_attempted=progress_data.problems_attempted,
            last_activity_at=progress_data.last_activity_at or datetime.now(timezone.utc),
        )
        db.add(progress)

    await db.commit()
    await db.refresh(progress)

    # Update topic mastery
    await _update_topic_mastery(db, user_id, progress)

    return progress


async def _update_topic_mastery(
    db: AsyncSession,
    user_id: UUID,
    progress: LearningProgress,
) -> None:
    """Update topic mastery based on progress."""
    result = await db.execute(
        select(TopicMastery).where(
            TopicMastery.user_id == user_id,
            TopicMastery.topic_id == progress.topic_id,
        )
    )
    mastery = result.scalar_one_or_none()

    # Simple mastery calculation
    if progress.problems_attempted > 0:
        solve_rate = progress.problems_solved / progress.problems_attempted
        time_factor = min(progress.time_spent_seconds / 3600, 10) / 10  # Up to 10 hours
        new_mastery = (solve_rate * 0.7 + time_factor * 0.3) * progress.mastery_level
    else:
        new_mastery = 0.0

    if mastery:
        mastery.current_mastery = min(new_mastery, 1.0)
        mastery.confidence = min(progress.problems_attempted / 20, 1.0)
        mastery.last_assessed_at = datetime.now(timezone.utc)
        mastery.updated_at = datetime.now(timezone.utc)
    else:
        mastery = TopicMastery(
            user_id=user_id,
            topic_id=progress.topic_id,
            topic_name=progress.topic_name,
            category=progress.category,
            current_mastery=min(new_mastery, 1.0),
            confidence=min(progress.problems_attempted / 20, 1.0),
            last_assessed_at=datetime.now(timezone.utc),
        )
        db.add(mastery)

    await db.commit()


async def get_learning_progress(
    db: AsyncSession,
    user_id: UUID,
    topic_id: Optional[str] = None,
) -> List[LearningProgress]:
    """Get learning progress for user."""
    query = select(LearningProgress).where(LearningProgress.user_id == user_id)
    if topic_id:
        query = query.where(LearningProgress.topic_id == topic_id)
    query = query.order_by(LearningProgress.last_activity_at.desc())
    result = await db.execute(query)
    return list(result.scalars().all())


async def get_topic_mastery(
    db: AsyncSession,
    user_id: UUID,
    category: Optional[str] = None,
) -> List[TopicMastery]:
    """Get topic mastery for user."""
    query = select(TopicMastery).where(TopicMastery.user_id == user_id)
    if category:
        query = query.where(TopicMastery.category == category)
    query = query.order_by(TopicMastery.current_mastery.desc())
    result = await db.execute(query)
    return list(result.scalars().all())


async def record_prediction_attempt(
    db: AsyncSession,
    user_id: UUID,
    attempt_data: PredictionAttemptCreate,
) -> PredictionAttempt:
    """Record a prediction attempt."""
    attempt = PredictionAttempt(
        user_id=user_id,
        problem_id=attempt_data.problem_id,
        predicted_complexity=attempt_data.predicted_complexity,
        actual_complexity=attempt_data.actual_complexity,
        predicted_output=attempt_data.predicted_output,
        actual_output=attempt_data.actual_output,
        is_correct=attempt_data.is_correct,
        confidence=attempt_data.confidence,
        explanation=attempt_data.explanation,
    )
    db.add(attempt)
    await db.commit()
    await db.refresh(attempt)
    return attempt


async def get_prediction_attempts(
    db: AsyncSession,
    user_id: UUID,
    problem_id: Optional[UUID] = None,
    limit: int = 50,
) -> List[PredictionAttempt]:
    """Get prediction attempts for user."""
    query = select(PredictionAttempt).where(PredictionAttempt.user_id == user_id)
    if problem_id:
        query = query.where(PredictionAttempt.problem_id == problem_id)
    query = query.order_by(PredictionAttempt.created_at.desc()).limit(limit)
    result = await db.execute(query)
    return list(result.scalars().all())


async def get_analytics_overview(
    db: AsyncSession,
    user_id: UUID,
) -> Dict[str, Any]:
    """Get analytics overview for user."""
    # Total problems solved
    result = await db.execute(
        select(func.sum(LearningProgress.problems_solved)).where(LearningProgress.user_id == user_id)
    )
    total_solved = result.scalar() or 0

    # Total time spent
    result = await db.execute(
        select(func.sum(LearningProgress.time_spent_seconds)).where(LearningProgress.user_id == user_id)
    )
    total_time = result.scalar() or 0

    # Topics mastered (mastery >= 0.8)
    result = await db.execute(
        select(func.count(TopicMastery.id)).where(
            TopicMastery.user_id == user_id,
            TopicMastery.current_mastery >= 0.8,
        )
    )
    topics_mastered = result.scalar() or 0

    # Topics in progress
    result = await db.execute(
        select(func.count(TopicMastery.id)).where(
            TopicMastery.user_id == user_id,
            TopicMastery.current_mastery > 0,
            TopicMastery.current_mastery < 0.8,
        )
    )
    topics_in_progress = result.scalar() or 0

    # Average mastery
    result = await db.execute(
        select(func.avg(TopicMastery.current_mastery)).where(TopicMastery.user_id == user_id)
    )
    avg_mastery = result.scalar() or 0.0

    # Recent activity (last 7 days)
    from datetime import timedelta
    week_ago = datetime.now(timezone.utc) - timedelta(days=7)
    result = await db.execute(
        select(LearningProgress).where(
            LearningProgress.user_id == user_id,
            LearningProgress.last_activity_at >= week_ago,
        ).order_by(LearningProgress.last_activity_at.desc()).limit(10)
    )
    recent = result.scalars().all()
    recent_activity = [
        {
            "topic_id": p.topic_id,
            "topic_name": p.topic_name,
            "problems_solved": p.problems_solved,
            "time_spent": p.time_spent_seconds,
            "date": p.last_activity_at.isoformat() if p.last_activity_at else None,
        }
        for p in recent
    ]

    # Calculate streak (simplified)
    current_streak = 0
    longest_streak = 0

    return {
        "total_problems_solved": total_solved,
        "total_time_spent_seconds": total_time,
        "current_streak_days": current_streak,
        "longest_streak_days": longest_streak,
        "topics_mastered": topics_mastered,
        "topics_in_progress": topics_in_progress,
        "average_mastery": round(avg_mastery, 2),
        "recent_activity": recent_activity,
    }


async def get_learning_paths(
    db: AsyncSession,
    user_id: UUID,
) -> List[LearningPath]:
    """Get available learning paths with enrollment status."""
    result = await db.execute(
        select(LearningPath).where(LearningPath.is_published == True)
    )
    paths = result.scalars().all()

    # Get enrollments
    enrollment_result = await db.execute(
        select(LearningPathEnrollment).where(LearningPathEnrollment.user_id == user_id)
    )
    enrollments = {e.path_id: e for e in enrollment_result.scalars().all()}

    # Add enrollment info to paths
    for path in paths:
        enrollment = enrollments.get(path.id)
        path.is_enrolled = enrollment is not None
        path.progress = enrollment.progress if enrollment else 0.0

    return list(paths)


async def enroll_in_learning_path(
    db: AsyncSession,
    user_id: UUID,
    path_id: UUID,
) -> bool:
    """Enroll user in learning path."""
    # Check if path exists
    result = await db.execute(select(LearningPath).where(LearningPath.id == path_id))
    path = result.scalar_one_or_none()
    if not path:
        return False

    # Check if already enrolled
    result = await db.execute(
        select(LearningPathEnrollment).where(
            LearningPathEnrollment.user_id == user_id,
            LearningPathEnrollment.path_id == path_id,
        )
    )
    if result.scalar_one_or_none():
        return True  # Already enrolled

    enrollment = LearningPathEnrollment(
        user_id=user_id,
        path_id=path_id,
    )
    db.add(enrollment)
    await db.commit()
    return True