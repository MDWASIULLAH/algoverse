"""
Project Schemas
"""
from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, ConfigDict
from uuid import UUID


class ProjectBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    algorithm_id: Optional[str] = None
    algorithm_name: Optional[str] = None
    language: str = Field(default="python")
    source_code: str = Field(default="")
    input_data: Optional[Dict[str, Any]] = None
    is_public: bool = False
    is_template: bool = False
    tags: List[str] = Field(default_factory=list)


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    algorithm_id: Optional[str] = None
    algorithm_name: Optional[str] = None
    language: Optional[str] = None
    source_code: Optional[str] = None
    input_data: Optional[Dict[str, Any]] = None
    is_public: Optional[bool] = None
    is_template: Optional[bool] = None
    tags: Optional[List[str]] = None


class ProjectResponse(ProjectBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    owner_id: UUID
    forked_from_id: Optional[UUID]
    created_at: datetime
    updated_at: datetime
    last_run_at: Optional[datetime]


class ProjectListResponse(BaseModel):
    projects: List[ProjectResponse]
    total: int
    page: int
    page_size: int


class CollaboratorBase(BaseModel):
    user_id: UUID
    role: str = Field(default="viewer")

class CollaboratorCreate(CollaboratorBase):
    pass


class CollaboratorUpdate(BaseModel):
    role: str


class CollaboratorResponse(CollaboratorBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    project_id: UUID
    added_at: datetime
    added_by_id: Optional[UUID]
    user_email: Optional[str] = None
    user_username: Optional[str] = None
    user_full_name: Optional[str] = None
    user_avatar_url: Optional[str] = None


class ForkRequest(BaseModel):
    name: Optional[str] = None


class ProjectFile(BaseModel):
    path: str
    content: str
    language: Optional[str] = None


class ProjectFilesResponse(BaseModel):
    files: List[ProjectFile]
    revision: str