"""
Learning & Analytics Schemas
"""
from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, ConfigDict
from uuid import UUID


class LearningProgressBase(BaseModel):
    topic_id: str
    topic_name: str
    mastery_level: float = Field(default=0.0, ge=0.0, le=1.0)
    time_spent_seconds: int = 0
    problems_solved: int = 0
    problems_attempted: int = 0
    last_activity_at: Optional[datetime] = None


class LearningProgressCreate(LearningProgressBase):
    pass


class LearningProgressUpdate(BaseModel):
    mastery_level: Optional[float] = Field(None, ge=0.0, le=1.0)
    time_spent_seconds: Optional[int] = None
    problems_solved: Optional[int] = None
    problems_attempted: Optional[int] = None
    last_activity_at: Optional[datetime] = None


class LearningProgressResponse(LearningProgressBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: datetime


class TopicMasteryBase(BaseModel):
    topic_id: str
    topic_name: str
    category: str
    prerequisites: List[str] = Field(default_factory=list)
    mastery_threshold: float = 0.8


class TopicMasteryResponse(TopicMasteryBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    current_mastery: float
    confidence: float
    last_assessed_at: Optional[datetime]
    created_at: datetime
    updated_at: datetime


class PredictionAttemptBase(BaseModel):
    problem_id: UUID
    predicted_complexity: str
    actual_complexity: Optional[str] = None
    predicted_output: Optional[Dict[str, Any]] = None
    actual_output: Optional[Dict[str, Any]] = None
    is_correct: Optional[bool] = None
    confidence: float = Field(default=0.5, ge=0.0, le=1.0)
    explanation: Optional[str] = None


class PredictionAttemptCreate(PredictionAttemptBase):
    pass


class PredictionAttemptResponse(PredictionAttemptBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    created_at: datetime


class AnalyticsOverview(BaseModel):
    total_problems_solved: int
    total_time_spent_seconds: int
    current_streak_days: int
    longest_streak_days: int
    topics_mastered: int
    topics_in_progress: int
    average_mastery: float
    recent_activity: List[Dict[str, Any]]


class LearningPathResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    description: str
    topics: List[str]
    estimated_hours: int
    difficulty: str
    progress: float
    is_enrolled: bool