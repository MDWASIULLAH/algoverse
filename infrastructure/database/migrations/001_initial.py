"""Initial migration - Create all tables"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers
revision = "001_initial"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Users table
    op.create_table(
        "user",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("email", sa.String(255), unique=True, nullable=False, index=True),
        sa.Column("username", sa.String(50), unique=True, nullable=False, index=True),
        sa.Column("hashed_password", sa.String(255), nullable=False),
        sa.Column("full_name", sa.String(100), nullable=True),
        sa.Column("avatar_url", sa.String(500), nullable=True),
        sa.Column("role", sa.Enum("user", "premium", "admin", "instructor", name="user_role"), default="user", nullable=False),
        sa.Column("is_email_verified", sa.Boolean, default=False, nullable=False),
        sa.Column("is_active", sa.Boolean, default=True, nullable=False),
        sa.Column("last_login_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), onupdate=sa.func.now(), nullable=False),
        sa.Column("preferences", postgresql.JSONB, default={}, nullable=False),
    )

    # Projects table
    op.create_table(
        "project",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("description", sa.Text, nullable=True),
        sa.Column("algorithm_id", sa.String(100), nullable=True, index=True),
        sa.Column("algorithm_name", sa.String(200), nullable=True),
        sa.Column("language", sa.String(50), nullable=False, default="python"),
        sa.Column("source_code", sa.Text, default="", nullable=False),
        sa.Column("input_data", postgresql.JSONB, nullable=True),
        sa.Column("is_public", sa.Boolean, default=False, nullable=False),
        sa.Column("is_template", sa.Boolean, default=False, nullable=False),
        sa.Column("tags", postgresql.ARRAY(sa.String), default=[], nullable=False),
        sa.Column("owner_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("user.id", ondelete="CASCADE"), nullable=False, index=True),
        sa.Column("forked_from_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("project.id", ondelete="SET NULL"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), onupdate=sa.func.now(), nullable=False),
        sa.Column("last_run_at", sa.DateTime(timezone=True), nullable=True),
    )

    # Project Collaborators table
    op.create_table(
        "project_collaborator",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("project_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("project.id", ondelete="CASCADE"), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("user.id", ondelete="CASCADE"), nullable=False),
        sa.Column("role", sa.Enum("viewer", "editor", "owner", name="collaborator_role"), default="viewer", nullable=False),
        sa.Column("added_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("added_by_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("user.id", ondelete="SET NULL"), nullable=True),
        sa.UniqueConstraint("project_id", "user_id", name="uq_project_collaborator_project_user"),
    )

    # Execution Runs table
    op.create_table(
        "execution_run",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("project_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("project.id", ondelete="CASCADE"), nullable=False, index=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("user.id", ondelete="CASCADE"), nullable=False, index=True),
        sa.Column("status", sa.Enum("pending", "queued", "running", "paused", "completed", "failed", "timeout", "memory_limit", "cancelled", "error", name="execution_status"), default="pending", nullable=False, index=True),
        sa.Column("language", sa.String(50), nullable=False),
        sa.Column("source_code", sa.Text, nullable=False),
        sa.Column("input_data", postgresql.JSONB, nullable=True),
        sa.Column("output_data", postgresql.JSONB, nullable=True),
        sa.Column("error", postgresql.JSONB, nullable=True),
        sa.Column("trace_id", sa.String(100), nullable=True, index=True),
        sa.Column("frame_count", sa.Integer, default=0, nullable=False),
        sa.Column("max_call_depth", sa.Integer, default=0, nullable=False),
        sa.Column("peak_memory_bytes", sa.BigInteger, default=0, nullable=False),
        sa.Column("cpu_time_ms", sa.Integer, default=0, nullable=False),
        sa.Column("wall_time_ms", sa.Integer, default=0, nullable=False),
        sa.Column("triggered_by", sa.Enum("manual", "scheduled", "api", "webhook", "test", name="trigger_type"), default="manual", nullable=False),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )

    # Run Logs table
    op.create_table(
        "run_log",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("run_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("execution_run.id", ondelete="CASCADE"), nullable=False, index=True),
        sa.Column("level", sa.String(20), nullable=False),
        sa.Column("message", sa.Text, nullable=False),
        sa.Column("data", postgresql.JSONB, nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )

    # Traces table
    op.create_table(
        "trace",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("trace_id", sa.String(100), unique=True, nullable=False, index=True),
        sa.Column("run_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("execution_run.id", ondelete="CASCADE"), nullable=False, index=True),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("algorithm_name", sa.String(200), nullable=False),
        sa.Column("algorithm_category", sa.String(100), nullable=False),
        sa.Column("time_complexity", sa.String(100), nullable=False),
        sa.Column("space_complexity", sa.String(100), nullable=False),
        sa.Column("language", sa.String(50), nullable=False),
        sa.Column("language_version", sa.String(50), nullable=False),
        sa.Column("source_code", sa.Text, nullable=False),
        sa.Column("input_data", postgresql.JSONB, nullable=False),
        sa.Column("config", postgresql.JSONB, nullable=False),
        sa.Column("environment", postgresql.JSONB, nullable=False),
        sa.Column("frame_count", sa.Integer, default=0, nullable=False),
        sa.Column("total_duration_ns", sa.BigInteger, default=0, nullable=False),
        sa.Column("peak_memory_bytes", sa.BigInteger, default=0, nullable=False),
        sa.Column("max_call_depth", sa.Integer, default=0, nullable=False),
        sa.Column("tags", postgresql.ARRAY(sa.String), default=[], nullable=False),
        sa.Column("file_path", sa.String(500), nullable=True),
        sa.Column("file_size", sa.BigInteger, nullable=True),
        sa.Column("checksum", sa.String(64), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
    )

    # Trace Frames table
    op.create_table(
        "trace_frame",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("trace_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("trace.id", ondelete="CASCADE"), nullable=False, index=True),
        sa.Column("frame_id", sa.Integer, nullable=False),
        sa.Column("timestamp", sa.DateTime(timezone=True), nullable=False),
        sa.Column("relative_time_ns", sa.BigInteger, nullable=False),
        sa.Column("location_file", sa.String(500), nullable=False),
        sa.Column("location_line", sa.Integer, nullable=False),
        sa.Column("location_column", sa.Integer, nullable=False),
        sa.Column("location_function", sa.String(200), nullable=True),
        sa.Column("call_stack", postgresql.JSONB, default=[], nullable=False),
        sa.Column("variables", postgresql.JSONB, default={}, nullable=False),
        sa.Column("highlights", postgresql.JSONB, default={}, nullable=False),
        sa.Column("metrics", postgresql.JSONB, default={}, nullable=False),
        sa.UniqueConstraint("trace_id", "frame_id", name="uq_trace_frame_trace_frame"),
    )

    # Trace Events table
    op.create_table(
        "trace_event",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("trace_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("trace.id", ondelete="CASCADE"), nullable=False, index=True),
        sa.Column("frame_id", sa.Integer, nullable=False),
        sa.Column("event_type", sa.String(50), nullable=False),
        sa.Column("timestamp_ns", sa.BigInteger, nullable=False),
        sa.Column("wall_time", sa.DateTime(timezone=True), nullable=False),
        sa.Column("data", postgresql.JSONB, default={}, nullable=False),
    )

    # Indexes
    op.create_index("ix_user_email_active", "user", ["email", "is_active"])
    op.create_index("ix_user_username_active", "user", ["username", "is_active"])
    op.create_index("ix_project_owner_updated", "project", ["owner_id", "updated_at"])
    op.create_index("ix_project_public_updated", "project", ["is_public", "updated_at"])
    op.create_index("ix_project_algorithm_language", "project", ["algorithm_id", "language"])
    op.create_index("ix_project_collaborator_user_project", "project_collaborator", ["user_id", "project_id"])
    op.create_index("ix_execution_run_user_created", "execution_run", ["user_id", "created_at"])
    op.create_index("ix_execution_run_project_status", "execution_run", ["project_id", "status"])
    op.create_index("ix_execution_run_trace_id", "execution_run", ["trace_id"])
    op.create_index("ix_run_log_run_created", "run_log", ["run_id", "created_at"])
    op.create_index("ix_trace_algorithm_language", "trace", ["algorithm_category", "language"])
    op.create_index("ix_trace_created_at", "trace", ["created_at"])
    op.create_index("ix_trace_frame_timestamp", "trace_frame", ["trace_id", "timestamp"])
    op.create_index("ix_trace_event_trace_frame", "trace_event", ["trace_id", "frame_id"])
    op.create_index("ix_trace_event_type", "trace_event", ["event_type"])


def downgrade() -> None:
    op.drop_table("trace_event")
    op.drop_table("trace_frame")
    op.drop_table("trace")
    op.drop_table("run_log")
    op.drop_table("execution_run")
    op.drop_table("project_collaborator")
    op.drop_table("project")
    op.drop_table("user")

    # Drop enums
    op.execute("DROP TYPE IF EXISTS user_role")
    op.execute("DROP TYPE IF EXISTS collaborator_role")
    op.execute("DROP TYPE IF EXISTS execution_status")
    op.execute("DROP TYPE IF EXISTS trigger_type")
