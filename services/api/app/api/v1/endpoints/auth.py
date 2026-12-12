"""
Authentication Endpoints
"""
from datetime import timedelta, datetime, timezone
from typing import Annotated, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Response, Request
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel, EmailStr
from jose import jwt, JWTError
import secrets
import uuid

from app.core.database import get_db
from app.core.security import (
    verify_password,
    get_password_hash,
    create_token_pair,
    decode_token,
    get_current_user,
    get_current_active_user,
    TokenData,
    Token,
    require_role,
)
from app.core.config import settings
from app.models.user import User, UserRole, RefreshToken, OAuthAccount
from app.schemas.auth import (
    UserCreate,
    UserResponse,
    LoginRequest,
    RefreshRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    ChangePasswordRequest,
    VerifyEmailRequest,
    ResendVerificationRequest,
    TokenResponse,
)
from app.services.auth_service import (
    create_refresh_token_record,
    revoke_refresh_token,
    revoke_all_user_tokens,
    create_oauth_account,
    get_oauth_account,
    link_oauth_account,
    generate_password_reset_token,
    verify_password_reset_token,
    send_password_reset_email,
    send_verification_email,
    verify_email_token,
    generate_verification_token,
)

router = APIRouter()


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None
    preferences: Optional[dict] = None


class OAuthURLResponse(BaseModel):
    url: str
    state: str


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
async def register(
    user_data: UserCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Register a new user."""
    result = await db.execute(select(User).where(User.email == user_data.email))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    result = await db.execute(select(User).where(User.username == user_data.username))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already taken",
        )

    user = User(
        email=user_data.email,
        username=user_data.username,
        hashed_password=get_password_hash(user_data.password),
        full_name=user_data.full_name,
        role=UserRole.USER,
    )

    db.add(user)
    await db.commit()
    await db.refresh(user)

    # Generate verification token
    verification_token = generate_verification_token()
    user.verification_token = verification_token
    user.verification_token_expires = datetime.now(timezone.utc) + timedelta(hours=24)
    await db.commit()

    # TODO: Send verification email
    # await send_verification_email(user.email, verification_token)

    tokens = create_token_pair(str(user.id), user.email, user.role.value)
    await create_refresh_token_record(db, user.id, tokens.refresh_token)
    return tokens


@router.post("/login", response_model=Token)
async def login(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Authenticate user and return access/refresh tokens."""
    result = await db.execute(select(User).where(User.email == form_data.username))
    user = result.scalar_one_or_none()

    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is disabled",
        )

    if not user.is_email_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Email not verified. Please check your inbox.",
        )

    user.last_login_at = datetime.now(timezone.utc)
    await db.commit()

    tokens = create_token_pair(str(user.id), user.email, user.role.value)
    await create_refresh_token_record(db, user.id, tokens.refresh_token)
    return tokens


@router.post("/refresh", response_model=Token)
async def refresh_token(
    refresh_data: RefreshRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Refresh access token using refresh token."""
    try:
        token_data = decode_token(refresh_data.refresh_token)
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
        )

    if token_data.type != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token type",
        )

    # Check if refresh token is revoked
    result = await db.execute(
        select(RefreshToken).where(
            RefreshToken.token == refresh_data.refresh_token,
            RefreshToken.revoked_at.is_(None),
            RefreshToken.expires_at > datetime.now(timezone.utc),
        )
    )
    stored_token = result.scalar_one_or_none()
    if not stored_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token revoked or expired",
        )

    # Revoke old refresh token
    await revoke_refresh_token(db, refresh_data.refresh_token)

    # Get user
    result = await db.execute(select(User).where(User.id == token_data.sub))
    user = result.scalar_one_or_none()
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive",
        )

    tokens = create_token_pair(str(user.id), user.email, user.role.value)
    await create_refresh_token_record(db, user.id, tokens.refresh_token)
    return tokens


@router.post("/logout")
async def logout(
    refresh_data: RefreshRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
):
    """Logout user and revoke refresh token."""
    await revoke_refresh_token(db, refresh_data.refresh_token)
    return {"message": "Successfully logged out"}


@router.post("/logout-all")
async def logout_all(
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
):
    """Logout from all devices."""
    await revoke_all_user_tokens(db, current_user.sub)
    return {"message": "Successfully logged out from all devices"}


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Get current user information."""
    result = await db.execute(select(User).where(User.id == current_user.sub))
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    return UserResponse.model_validate(user)


@router.patch("/me", response_model=UserResponse)
async def update_current_user(
    user_update: UserUpdate,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Update current user profile."""
    result = await db.execute(select(User).where(User.id == current_user.sub))
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    update_data = user_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(user, field, value)

    await db.commit()
    await db.refresh(user)

    return UserResponse.model_validate(user)


@router.delete("/me")
async def delete_account(
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Delete current user account."""
    result = await db.execute(select(User).where(User.id == current_user.sub))
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    # Revoke all tokens
    await revoke_all_user_tokens(db, current_user.sub)

    # Soft delete - mark as inactive
    user.is_active = False
    user.email = f"deleted_{user.id}@deleted.local"
    user.username = f"deleted_{user.id}"
    await db.commit()

    return {"message": "Account deleted successfully"}


@router.post("/password", status_code=status.HTTP_200_OK)
async def change_password(
    password_data: ChangePasswordRequest,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Change user password."""
    result = await db.execute(select(User).where(User.id == current_user.sub))
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    if not verify_password(password_data.current_password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect",
        )

    user.hashed_password = get_password_hash(password_data.new_password)
    await revoke_all_user_tokens(db, current_user.sub)
    await db.commit()

    return {"message": "Password changed successfully. Please log in again."}


@router.post("/forgot-password")
async def forgot_password(
    request: ForgotPasswordRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Request password reset email."""
    result = await db.execute(select(User).where(User.email == request.email))
    user = result.scalar_one_or_none()

    # Always return success to prevent email enumeration
    if user:
        reset_token = generate_password_reset_token()
        user.reset_token = reset_token
        user.reset_token_expires = datetime.now(timezone.utc) + timedelta(hours=1)
        await db.commit()

        # TODO: Send password reset email
        # await send_password_reset_email(user.email, reset_token)

    return {"message": "If the email exists, a reset link has been sent"}


@router.post("/reset-password")
async def reset_password(
    request: ResetPasswordRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Reset password with token."""
    user_id = verify_password_reset_token(request.token)
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset token",
        )

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if not user or user.reset_token != request.token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset token",
        )

    if user.reset_token_expires < datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reset token has expired",
        )

    user.hashed_password = get_password_hash(request.password)
    user.reset_token = None
    user.reset_token_expires = None
    await revoke_all_user_tokens(db, str(user.id))
    await db.commit()

    return {"message": "Password reset successfully"}


@router.post("/verify-email")
async def verify_email(
    request: VerifyEmailRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Verify email with token."""
    user_id = verify_email_token(request.token)
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification token",
        )

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if not user or user.verification_token != request.token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification token",
        )

    user.is_email_verified = True
    user.verification_token = None
    user.verification_token_expires = None
    await db.commit()

    return {"message": "Email verified successfully"}


@router.post("/resend-verification")
async def resend_verification(
    request: ResendVerificationRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Resend verification email."""
    result = await db.execute(select(User).where(User.email == request.email))
    user = result.scalar_one_or_none()

    if user and not user.is_email_verified:
        verification_token = generate_verification_token()
        user.verification_token = verification_token
        user.verification_token_expires = datetime.now(timezone.utc) + timedelta(hours=24)
        await db.commit()

        # TODO: Send verification email
        # await send_verification_email(user.email, verification_token)

    return {"message": "If the email exists and is not verified, a verification link has been sent"}


@router.get("/oauth/google", response_model=OAuthURLResponse)
async def google_oauth_url():
    """Get Google OAuth authorization URL."""
    if not settings.GOOGLE_CLIENT_ID or not settings.GOOGLE_REDIRECT_URI:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google OAuth not configured",
        )

    state = secrets.token_urlsafe(32)
    params = {
        "client_id": settings.GOOGLE_CLIENT_ID,
        "redirect_uri": settings.GOOGLE_REDIRECT_URI,
        "response_type": "code",
        "scope": "openid email profile",
        "state": state,
        "access_type": "offline",
        "prompt": "consent",
    }
    from urllib.parse import urlencode
    url = f"https://accounts.google.com/o/oauth2/v2/auth?{urlencode(params)}"
    return OAuthURLResponse(url=url, state=state)


@router.get("/oauth/google/callback")
async def google_oauth_callback(
    code: str,
    state: str,
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Handle Google OAuth callback."""
    if not settings.GOOGLE_CLIENT_ID or not settings.GOOGLE_CLIENT_SECRET:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google OAuth not configured",
        )

    import httpx

    # Exchange code for tokens
    token_url = "https://oauth2.googleapis.com/token"
    token_data = {
        "client_id": settings.GOOGLE_CLIENT_ID,
        "client_secret": settings.GOOGLE_CLIENT_SECRET,
        "code": code,
        "redirect_uri": settings.GOOGLE_REDIRECT_URI,
        "grant_type": "authorization_code",
    }

    async with httpx.AsyncClient() as client:
        token_response = await client.post(token_url, data=token_data)
        token_response.raise_for_status()
        tokens = token_response.json()

    # Get user info
    userinfo_url = "https://www.googleapis.com/oauth2/v2/userinfo"
    headers = {"Authorization": f"Bearer {tokens['access_token']}"}

    async with httpx.AsyncClient() as client:
        userinfo_response = await client.get(userinfo_url, headers=headers)
        userinfo_response.raise_for_status()
        userinfo = userinfo_response.json()

    google_id = userinfo["id"]
    email = userinfo["email"]
    name = userinfo.get("name")
    picture = userinfo.get("picture")

    # Check if OAuth account exists
    oauth_account = await get_oauth_account(db, "google", google_id)

    if oauth_account:
        # Existing OAuth account - log in
        result = await db.execute(select(User).where(User.id == oauth_account.user_id))
        user = result.scalar_one_or_none()
        if not user or not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account disabled",
            )
    else:
        # New OAuth account - check if user exists with email
        result = await db.execute(select(User).where(User.email == email))
        user = result.scalar_one_or_none()

        if user:
            # Link OAuth account to existing user
            await link_oauth_account(db, user.id, "google", google_id, tokens.get("refresh_token"))
        else:
            # Create new user
            username_base = email.split("@")[0]
            username = username_base
            counter = 1
            while True:
                result = await db.execute(select(User).where(User.username == username))
                if not result.scalar_one_or_none():
                    break
                username = f"{username_base}{counter}"
                counter += 1

            user = User(
                email=email,
                username=username,
                hashed_password=get_password_hash(secrets.token_urlsafe(32)),
                full_name=name,
                avatar_url=picture,
                role=UserRole.USER,
                is_email_verified=True,
            )
            db.add(user)
            await db.commit()
            await db.refresh(user)
            await create_oauth_account(db, user.id, "google", google_id, tokens.get("refresh_token"))

    user.last_login_at = datetime.now(timezone.utc)
    await db.commit()

    auth_tokens = create_token_pair(str(user.id), user.email, user.role.value)
    await create_refresh_token_record(db, user.id, auth_tokens.refresh_token)

    # Redirect to frontend with tokens
    from urllib.parse import urlencode
    frontend_url = settings.FRONTEND_URL or "http://localhost:3000"
    redirect_url = f"{frontend_url}/auth/callback?{urlencode({'access_token': auth_tokens.access_token, 'refresh_token': auth_tokens.refresh_token})}"

    from fastapi.responses import RedirectResponse
    return RedirectResponse(url=redirect_url)


@router.get("/sessions")
async def get_active_sessions(
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Get active sessions for current user."""
    result = await db.execute(
        select(RefreshToken).where(
            RefreshToken.user_id == current_user.sub,
            RefreshToken.revoked_at.is_(None),
            RefreshToken.expires_at > datetime.now(timezone.utc),
        ).order_by(RefreshToken.created_at.desc())
    )
    tokens = result.scalars().all()

    return [
        {
            "id": str(t.id),
            "created_at": t.created_at.isoformat(),
            "expires_at": t.expires_at.isoformat(),
            "user_agent": t.user_agent,
            "ip_address": t.ip_address,
            "is_current": False,  # Would need to track current token
        }
        for t in tokens
    ]


@router.delete("/sessions/{session_id}")
async def revoke_session(
    session_id: uuid.UUID,
    current_user: Annotated[TokenData, Depends(get_current_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """Revoke a specific session."""
    result = await db.execute(
        select(RefreshToken).where(
            RefreshToken.id == session_id,
            RefreshToken.user_id == current_user.sub,
        )
    )
    token = result.scalar_one_or_none()

    if not token:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found",
        )

    await revoke_refresh_token(db, token.token)
    return {"message": "Session revoked"}