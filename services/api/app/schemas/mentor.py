"""
AI Mentor Schemas
"""
from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, ConfigDict
from uuid import UUID


class MentorQueryBase(BaseModel):
    query: str = Field(..., min_length=1, max_length=5000)
    context: Optional[Dict[str, Any]] = None
    conversation_id: Optional[UUID] = None


class MentorQueryCreate(MentorQueryBase):
    pass


class MentorQueryResponse(MentorQueryBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    response: str
    model_used: str
    tokens_used: int
    latency_ms: int
    created_at: datetime


class MentorConversationBase(BaseModel):
    title: Optional[str] = None


class MentorConversationCreate(MentorConversationBase):
    pass


class MentorConversationUpdate(BaseModel):
    title: Optional[str] = None
    is_archived: Optional[bool] = None


class MentorConversationResponse(MentorConversationBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    is_archived: bool
    message_count: int
    last_message_at: Optional[datetime]
    created_at: datetime
    updated_at: datetime


class MentorConversationListResponse(BaseModel):
    conversations: List[MentorConversationResponse]
    total: int
    page: int
    page_size: int


class MentorContext(BaseModel):
    current_file: Optional[str] = None
    current_code: Optional[str] = None
    current_language: Optional[str] = None
    selected_text: Optional[str] = None
    cursor_position: Optional[Dict[str, int]] = None
    project_id: Optional[UUID] = None
    trace_id: Optional[str] = None
    frame_id: Optional[int] = None


class MentorSuggestion(BaseModel):
    type: str
    title: str
    description: str
    code_snippet: Optional[str] = None
    confidence: float = Field(default=0.5, ge=0.0, le=1.0)