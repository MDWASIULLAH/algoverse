"""
Authentication Service
"""
import secrets
import hashlib
from datetime import datetime, timedelta, timezone
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID

from app.models.user import User, RefreshToken, OAuthAccount
from app.core.security import get_password_hash, verify_password
from app.core.config import settings


async def create_refresh_token_record(
    db: AsyncSession,
    user_id: UUID,
    token: str,
    user_agent: Optional[str] = None,
    ip_address: Optional[str] = None,
) -> RefreshToken:
    """Create a refresh token record."""
    # Hash the token for storage
    token_hash = hashlib.sha256(token.encode()).hexdigest()
    expires_at = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)

    refresh_token = RefreshToken(
        user_id=user_id,
        token_hash=token_hash,
        expires_at=expires_at,
        user_agent=user_agent,
        ip_address=ip_address,
    )
    db.add(refresh_token)
    await db.commit()
    await db.refresh(refresh_token)
    return refresh_token


async def revoke_refresh_token(db: AsyncSession, token: str) -> bool:
    """Revoke a refresh token."""
    token_hash = hashlib.sha256(token.encode()).hexdigest()
    result = await db.execute(
        select(RefreshToken).where(RefreshToken.token_hash == token_hash)
    )
    refresh_token = result.scalar_one_or_none()

    if refresh_token and refresh_token.revoked_at is None:
        refresh_token.revoked_at = datetime.now(timezone.utc)
        await db.commit()
        return True
    return False


async def revoke_all_user_tokens(db: AsyncSession, user_id: UUID) -> int:
    """Revoke all refresh tokens for a user."""
    result = await db.execute(
        select(RefreshToken).where(
            RefreshToken.user_id == user_id,
            RefreshToken.revoked_at.is_(None),
        )
    )
    tokens = result.scalars().all()
    count = 0
    for token in tokens:
        token.revoked_at = datetime.now(timezone.utc)
        count += 1
    await db.commit()
    return count


async def get_refresh_token(db: AsyncSession, token: str) -> Optional[RefreshToken]:
    """Get a refresh token by value."""
    token_hash = hashlib.sha256(token.encode()).hexdigest()
    result = await db.execute(
        select(RefreshToken).where(
            RefreshToken.token_hash == token_hash,
            RefreshToken.revoked_at.is_(None),
            RefreshToken.expires_at > datetime.now(timezone.utc),
        )
    )
    return result.scalar_one_or_none()


async def create_oauth_account(
    db: AsyncSession,
    user_id: UUID,
    provider: str,
    provider_user_id: str,
    refresh_token: Optional[str] = None,
) -> OAuthAccount:
    """Create an OAuth account link."""
    oauth_account = OAuthAccount(
        user_id=user_id,
        provider=provider,
        provider_user_id=provider_user_id,
        refresh_token=refresh_token,
    )
    db.add(oauth_account)
    await db.commit()
    await db.refresh(oauth_account)
    return oauth_account


async def get_oauth_account(
    db: AsyncSession,
    provider: str,
    provider_user_id: str,
) -> Optional[OAuthAccount]:
    """Get an OAuth account by provider and provider user ID."""
    result = await db.execute(
        select(OAuthAccount).where(
            OAuthAccount.provider == provider,
            OAuthAccount.provider_user_id == provider_user_id,
        )
    )
    return result.scalar_one_or_none()


async def link_oauth_account(
    db: AsyncSession,
    user_id: UUID,
    provider: str,
    provider_user_id: str,
    refresh_token: Optional[str] = None,
) -> OAuthAccount:
    """Link an OAuth account to an existing user."""
    oauth_account = OAuthAccount(
        user_id=user_id,
        provider=provider,
        provider_user_id=provider_user_id,
        refresh_token=refresh_token,
    )
    db.add(oauth_account)
    await db.commit()
    await db.refresh(oauth_account)
    return oauth_account


def generate_verification_token() -> str:
    """Generate a secure verification token."""
    return secrets.token_urlsafe(32)


def generate_password_reset_token() -> str:
    """Generate a secure password reset token."""
    return secrets.token_urlsafe(32)


def verify_verification_token(token: str) -> Optional[UUID]:
    """Verify a verification token and return user ID."""
    # In a real implementation, this would decode a JWT or look up in database
    # For now, we'll use a simple approach where the token is stored in the user record
    # This is a placeholder - actual implementation would use signed tokens
    return None  # Placeholder


def verify_password_reset_token(token: str) -> Optional[UUID]:
    """Verify a password reset token and return user ID."""
    # Placeholder - actual implementation would use signed tokens with expiry
    return None


async def send_verification_email(email: str, token: str) -> None:
    """Send email verification email."""
    # TODO: Implement email sending
    pass


async def send_password_reset_email(email: str, token: str) -> None:
    """Send password reset email."""
    # TODO: Implement email sending
    pass


def verify_email_token(token: str) -> Optional[UUID]:
    """Verify email token and return user ID."""
    # Placeholder - would decode JWT or lookup in database
    return None