"""
API v1 Router
"""
from fastapi import APIRouter

from app.api.v1.endpoints import auth, sync, projects, execution, problems, learning, mentor

api_router = APIRouter()

# Authentication
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])

# Sync
api_router.include_router(sync.router, prefix="/sync", tags=["Sync"])

# Projects
api_router.include_router(projects.router, prefix="/projects", tags=["Projects"])

# Executions/Runs
api_router.include_router(execution.router, prefix="", tags=["Executions"])

# Problems
api_router.include_router(problems.router, prefix="/problems", tags=["Problems"])

# Learning
api_router.include_router(learning.router, prefix="/learning", tags=["Learning"])

# AI Mentor
api_router.include_router(mentor.router, prefix="/mentor", tags=["Mentor"])
from app.api.v1.endpoints import mastery
api_router.include_router(mastery.router, tags=["Mastery"])
