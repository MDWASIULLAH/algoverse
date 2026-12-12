"""
Mentor Service
"""
import time
import uuid
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload

from app.models.mentor import MentorConversation, MentorQuery
from app.schemas.mentor import MentorQueryCreate, MentorConversationCreate, MentorConversationUpdate, MentorContext, MentorSuggestion


async def ask_mentor(
    db: AsyncSession,
    user_id: UUID,
    query_data: MentorQueryCreate,
) -> MentorQuery:
    """Ask the AI mentor a question."""
    start_time = time.time()

    # Get or create conversation
    conversation = None
    if query_data.conversation_id:
        result = await db.execute(
            select(MentorConversation).where(
                MentorConversation.id == query_data.conversation_id,
                MentorConversation.user_id == user_id,
            )
        )
        conversation = result.scalar_one_or_none()

    if not conversation:
        conversation = MentorConversation(
            user_id=user_id,
            title=query_data.query[:50] + "..." if len(query_data.query) > 50 else query_data.query,
        )
        db.add(conversation)
        await db.flush()

    # Call AI model (mock for now)
    response_text = await _call_ai_model(query_data.query, query_data.context)

    latency_ms = int((time.time() - start_time) * 1000)

    # Create query record
    query = MentorQuery(
        conversation_id=conversation.id,
        user_id=user_id,
        query=query_data.query,
        context=query_data.context,
        response=response_text,
        model_used="gpt-4",  # Would be actual model
        tokens_used=len(response_text.split()) * 1.3,  # Rough estimate
        latency_ms=latency_ms,
    )
    db.add(query)

    # Update conversation
    conversation.message_count += 1
    conversation.last_message_at = datetime.now(timezone.utc)
    conversation.updated_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(query)
    return query


async def _call_ai_model(query: str, context: Optional[Dict[str, Any]]) -> str:
    """Call AI model for mentor response."""
    # This would integrate with OpenAI, Anthropic, or local model
    # Mock response for now
    return f"I understand you're asking about: {query[:100]}... This is a mock response from the AI mentor. In production, this would call an actual LLM with your code context."


async def create_conversation(
    db: AsyncSession,
    user_id: UUID,
    conversation_data: MentorConversationCreate,
) -> MentorConversation:
    """Create a new mentor conversation."""
    conversation = MentorConversation(
        user_id=user_id,
        title=conversation_data.title,
    )
    db.add(conversation)
    await db.commit()
    await db.refresh(conversation)
    return conversation


async def get_conversation(
    db: AsyncSession,
    conversation_id: UUID,
    user_id: UUID,
) -> Optional[MentorConversation]:
    """Get conversation with queries."""
    result = await db.execute(
        select(MentorConversation)
        .where(
            MentorConversation.id == conversation_id,
            MentorConversation.user_id == user_id,
        )
        .options(selectinload(MentorConversation.queries))
    )
    return result.scalar_one_or_none()


async def list_conversations(
    db: AsyncSession,
    user_id: UUID,
    page: int = 1,
    page_size: int = 20,
    archived: bool = False,
) -> Tuple[List[MentorConversation], int]:
    """List mentor conversations."""
    query = select(MentorConversation).where(
        MentorConversation.user_id == user_id,
        MentorConversation.is_archived == archived,
    )

    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar()

    query = query.order_by(MentorConversation.updated_at.desc()).offset((page - 1) * page_size).limit(page_size)
    query = query.options(selectinload(MentorConversation.queries))
    result = await db.execute(query)
    conversations = result.scalars().all()

    return list(conversations), total


async def update_conversation(
    db: AsyncSession,
    conversation_id: UUID,
    user_id: UUID,
    conversation_data: MentorConversationUpdate,
) -> Optional[MentorConversation]:
    """Update a conversation."""
    result = await db.execute(
        select(MentorConversation).where(
            MentorConversation.id == conversation_id,
            MentorConversation.user_id == user_id,
        )
    )
    conversation = result.scalar_one_or_none()

    if not conversation:
        return None

    update_data = conversation_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(conversation, field, value)

    conversation.updated_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(conversation)
    return conversation


async def delete_conversation(
    db: AsyncSession,
    conversation_id: UUID,
    user_id: UUID,
) -> bool:
    """Delete a conversation."""
    result = await db.execute(
        select(MentorConversation).where(
            MentorConversation.id == conversation_id,
            MentorConversation.user_id == user_id,
        )
    )
    conversation = result.scalar_one_or_none()

    if not conversation:
        return False

    await db.delete(conversation)
    await db.commit()
    return True


async def get_suggestions(
    user_id: UUID,
    context: MentorContext,
) -> List[Dict[str, Any]]:
    """Get proactive suggestions from mentor."""
    # This would analyze context and return relevant suggestions
    # Mock implementation
    suggestions = []

    if context.current_code and len(context.current_code) > 100:
        suggestions.append({
            "type": "optimization",
            "title": "Consider optimizing this algorithm",
            "description": "The current implementation may have room for improvement in time complexity.",
            "confidence": 0.7,
        })

    if context.trace_id and context.frame_id:
        suggestions.append({
            "type": "explanation",
            "title": "Explain this execution step",
            "description": "I can explain what's happening at this point in the trace.",
            "confidence": 0.9,
        })

    return suggestions