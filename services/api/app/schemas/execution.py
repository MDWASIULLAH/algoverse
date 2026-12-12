"""
Execution Schemas
"""
from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, ConfigDict
from uuid import UUID


class ExecutionRunBase(BaseModel):
    project_id: UUID
    language: str
    source_code: str
    input_data: Optional[Dict[str, Any]] = None
    triggered_by: str = Field(default="manual")


class ExecutionRunCreate(ExecutionRunBase):
    pass


class ExecutionRunUpdate(BaseModel):
    status: Optional[str] = None
    output_data: Optional[Dict[str, Any]] = None
    error: Optional[Dict[str, Any]] = None
    trace_id: Optional[str] = None
    frame_count: Optional[int] = None
    max_call_depth: Optional[int] = None
    peak_memory_bytes: Optional[int] = None
    cpu_time_ms: Optional[int] = None
    wall_time_ms: Optional[int] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None


class ExecutionRunResponse(ExecutionRunBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    status: str
    output_data: Optional[Dict[str, Any]]
    error: Optional[Dict[str, Any]]
    trace_id: Optional[str]
    frame_count: int
    max_call_depth: int
    peak_memory_bytes: int
    cpu_time_ms: int
    wall_time_ms: int
    triggered_by: str
    started_at: Optional[datetime]
    completed_at: Optional[datetime]
    created_at: datetime


class ExecutionRunListResponse(BaseModel):
    runs: List[ExecutionRunResponse]
    total: int
    page: int
    page_size: int


class ExecutionCancelRequest(BaseModel):
    run_id: UUID


class TraceCreate(BaseModel):
    trace_id: str
    run_id: UUID
    name: str
    algorithm_name: str
    algorithm_category: str
    time_complexity: str
    space_complexity: str
    language: str
    language_version: str
    source_code: str
    input_data: Dict[str, Any]
    config: Dict[str, Any]
    environment: Dict[str, Any]
    frame_count: int
    total_duration_ns: int
    peak_memory_bytes: int
    max_call_depth: int
    tags: List[str] = Field(default_factory=list)
    file_path: Optional[str] = None
    file_size: Optional[int] = None
    checksum: Optional[str] = None


class TraceFrameCreate(BaseModel):
    frame_id: int
    timestamp: datetime
    relative_time_ns: int
    location_file: str
    location_line: int
    location_column: int
    location_function: Optional[str] = None
    call_stack: List[Dict[str, Any]] = Field(default_factory=list)
    variables: Dict[str, Any] = Field(default_factory=dict)
    highlights: Dict[str, Any] = Field(default_factory=dict)
    metrics: Dict[str, Any] = Field(default_factory=dict)


class TraceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    trace_id: str
    run_id: UUID
    name: str
    algorithm_name: str
    algorithm_category: str
    time_complexity: str
    space_complexity: str
    language: str
    language_version: str
    source_code: str
    input_data: Dict[str, Any]
    config: Dict[str, Any]
    environment: Dict[str, Any]
    frame_count: int
    total_duration_ns: int
    peak_memory_bytes: int
    max_call_depth: int
    tags: List[str]
    file_path: Optional[str]
    file_size: Optional[int]
    checksum: Optional[str]
    created_at: datetime
    completed_at: Optional[datetime]


class TraceFrameResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    trace_id: UUID
    frame_id: int
    timestamp: datetime
    relative_time_ns: int
    location_file: str
    location_line: int
    location_column: int
    location_function: Optional[str]
    call_stack: List[Dict[str, Any]]
    variables: Dict[str, Any]
    highlights: Dict[str, Any]
    metrics: Dict[str, Any]


class TraceListResponse(BaseModel):
    traces: List[TraceResponse]
    total: int
    page: int
    page_size: int