"""
Problems & Challenges Schemas
"""
from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, ConfigDict
from uuid import UUID


class TestCaseBase(BaseModel):
    name: str
    input_data: Dict[str, Any]
    expected_output: Dict[str, Any]
    is_hidden: bool = False
    points: int = 10
    order: int = 0


class TestCaseCreate(TestCaseBase):
    pass


class TestCaseUpdate(BaseModel):
    name: Optional[str] = None
    input_data: Optional[Dict[str, Any]] = None
    expected_output: Optional[Dict[str, Any]] = None
    is_hidden: Optional[bool] = None
    points: Optional[int] = None
    order: Optional[int] = None


class TestCaseResponse(TestCaseBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    problem_id: UUID
    created_at: datetime
    updated_at: datetime


class ProblemBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: str
    difficulty: str = Field(..., pattern="^(easy|medium|hard)$")
    category: str
    tags: List[str] = Field(default_factory=list)
    time_limit_ms: int = 2000
    memory_limit_mb: int = 256
    starter_code: Dict[str, str] = Field(default_factory=dict)
    solution_code: Optional[Dict[str, str]] = None
    hints: List[str] = Field(default_factory=list)
    is_published: bool = False


class ProblemCreate(ProblemBase):
    test_cases: List[TestCaseCreate] = Field(default_factory=list)


class ProblemUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    difficulty: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None
    time_limit_ms: Optional[int] = None
    memory_limit_mb: Optional[int] = None
    starter_code: Optional[Dict[str, str]] = None
    solution_code: Optional[Dict[str, str]] = None
    hints: Optional[List[str]] = None
    is_published: Optional[bool] = None


class ProblemResponse(ProblemBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    author_id: UUID
    created_at: datetime
    updated_at: datetime
    test_cases: List[TestCaseResponse] = Field(default_factory=list)


class ProblemListResponse(BaseModel):
    problems: List[ProblemResponse]
    total: int
    page: int
    page_size: int


class SubmissionBase(BaseModel):
    problem_id: UUID
    language: str
    source_code: str


class SubmissionCreate(SubmissionBase):
    pass


class SubmissionResponse(SubmissionBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    status: str
    score: float
    passed_tests: int
    total_tests: int
    execution_time_ms: int
    memory_used_mb: int
    error_message: Optional[str]
    test_results: List[Dict[str, Any]] = Field(default_factory=list)
    created_at: datetime


class SubmissionListResponse(BaseModel):
    submissions: List[SubmissionResponse]
    total: int
    page: int
    page_size: int


class RunCodeRequest(BaseModel):
    language: str
    source_code: str
    input_data: Optional[Dict[str, Any]] = None
    time_limit_ms: Optional[int] = None
    memory_limit_mb: Optional[int] = None


class RunCodeResponse(BaseModel):
    output: Optional[Dict[str, Any]]
    error: Optional[str]
    execution_time_ms: int
    memory_used_mb: int
    stdout: str
    stderr: str