"""
AI Mentor Endpoints
"""
from datetime import datetime, timezone
from typing import Annotated, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from uuid import UUID

from app.core.database import get_db
from app.core.security import get_current_active_user, TokenData
from app.models.mentor import MentorConversation, MentorQuery
from app.schemas.mentor import (
    MentorQueryCreate,
    MentorQueryResponse,
    MentorConversationCreate,
    MentorConversationUpdate,
    MentorConversationResponse,
    MentorConversationListResponse,
    MentorContext,
    MentorSuggestion,
)
from app.services.mentor_service import (
    ask_mentor,
    create_conversation,
    get_conversation,
    list_conversations,
    update_conversation,
    delete_conversation,
    get_suggestions,
)

router = APIRouter()


@router.post("/ask", response_model=MentorQueryResponse)
async def ask_mentor_endpoint(
    query_data: MentorQueryCreate,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Ask the AI mentor a question."""
    response = await ask_mentor(db, current_user.sub, query_data)
    return MentorQueryResponse.model_validate(response)


@router.post("/conversations", response_model=MentorConversationResponse, status_code=status.HTTP_201_CREATED)
async def create_conversation_endpoint(
    conversation_data: MentorConversationCreate,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Create a new mentor conversation."""
    conversation = await create_conversation(db, current_user.sub, conversation_data)
    return MentorConversationResponse.model_validate(conversation)


@router.get("/conversations", response_model=MentorConversationListResponse)
async def list_conversations_endpoint(
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    archived: bool = False,
):
    """List mentor conversations."""
    conversations, total = await list_conversations(db, current_user.sub, page, page_size, archived)
    return MentorConversationListResponse(
        conversations=[MentorConversationResponse.model_validate(c) for c in conversations],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/conversations/{conversation_id}", response_model=MentorConversationResponse)
async def get_conversation_endpoint(
    conversation_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Get a mentor conversation with messages."""
    conversation = await get_conversation(db, conversation_id, current_user.sub)
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found",
        )
    return MentorConversationResponse.model_validate(conversation)


@router.patch("/conversations/{conversation_id}", response_model=MentorConversationResponse)
async def update_conversation_endpoint(
    conversation_id: UUID,
    conversation_data: MentorConversationUpdate,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Update a mentor conversation."""
    conversation = await update_conversation(db, conversation_id, current_user.sub, conversation_data)
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found",
        )
    return MentorConversationResponse.model_validate(conversation)


@router.delete("/conversations/{conversation_id}")
async def delete_conversation_endpoint(
    conversation_id: UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Delete a mentor conversation."""
    success = await delete_conversation(db, conversation_id, current_user.sub)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found",
        )
    return {"message": "Conversation deleted"}


@router.post("/suggestions", response_model=List[MentorSuggestion])
async def get_mentor_suggestions(
    context: MentorContext,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
):
    """Get proactive suggestions from mentor based on context."""
    suggestions = await get_suggestions(current_user.sub, context)
    return [MentorSuggestion(**s) for s in suggestions]