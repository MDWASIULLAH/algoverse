"""
Problems Service
"""
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from uuid import UUID

from app.models.problems import Problem, TestCase, Submission
from app.schemas.problems import ProblemCreate, ProblemUpdate, TestCaseCreate, SubmissionCreate, RunCodeRequest, RunCodeResponse


async def create_problem(
    db: AsyncSession,
    author_id: UUID,
    problem_data: ProblemCreate,
) -> Problem:
    """Create a new problem."""
    problem = Problem(
        author_id=author_id,
        title=problem_data.title,
        description=problem_data.description,
        difficulty=problem_data.difficulty,
        category=problem_data.category,
        tags=problem_data.tags,
        time_limit_ms=problem_data.time_limit_ms,
        memory_limit_mb=problem_data.memory_limit_mb,
        starter_code=problem_data.starter_code,
        solution_code=problem_data.solution_code,
        hints=problem_data.hints,
        is_published=problem_data.is_published,
    )
    db.add(problem)
    await db.flush()

    # Add test cases
    for tc_data in problem_data.test_cases:
        test_case = TestCase(
            problem_id=problem.id,
            name=tc_data.name,
            input_data=tc_data.input_data,
            expected_output=tc_data.expected_output,
            is_hidden=tc_data.is_hidden,
            points=tc_data.points,
            order=tc_data.order,
        )
        db.add(test_case)

    await db.commit()
    await db.refresh(problem)
    return problem


async def get_problem(
    db: AsyncSession,
    problem_id: UUID,
    include_hidden: bool = False,
) -> Optional[Problem]:
    """Get problem by ID."""
    query = select(Problem).where(Problem.id == problem_id)

    if not include_hidden:
        query = query.where(Problem.is_published == True)

    query = query.options(selectinload(Problem.test_cases))
    result = await db.execute(query)
    return result.scalar_one_or_none()


async def list_problems(
    db: AsyncSession,
    page: int = 1,
    page_size: int = 20,
    difficulty: Optional[str] = None,
    category: Optional[str] = None,
    tag: Optional[str] = None,
    search: Optional[str] = None,
    is_published: bool = True,
) -> Tuple[List[Problem], int]:
    """List problems."""
    query = select(Problem)

    if is_published:
        query = query.where(Problem.is_published == True)

    if difficulty:
        query = query.where(Problem.difficulty == difficulty)

    if category:
        query = query.where(Problem.category == category)

    if tag:
        query = query.where(Problem.tags.contains([tag]))

    if search:
        query = query.where(
            Problem.title.ilike(f"%{search}%") | Problem.description.ilike(f"%{search}%")
        )

    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar()

    query = query.options(selectinload(Problem.test_cases)).order_by(Problem.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(query)
    problems = result.scalars().all()

    return list(problems), total


async def update_problem(
    db: AsyncSession,
    problem_id: UUID,
    problem_data: ProblemUpdate,
) -> Optional[Problem]:
    """Update a problem."""
    result = await db.execute(select(Problem).where(Problem.id == problem_id))
    problem = result.scalar_one_or_none()

    if not problem:
        return None

    update_data = problem_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        if field != "test_cases":
            setattr(problem, field, value)

    problem.updated_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(problem)
    return problem


async def delete_problem(
    db: AsyncSession,
    problem_id: UUID,
) -> bool:
    """Delete a problem."""
    result = await db.execute(select(Problem).where(Problem.id == problem_id))
    problem = result.scalar_one_or_none()

    if not problem:
        return False

    await db.delete(problem)
    await db.commit()
    return True


async def submit_solution(
    db: AsyncSession,
    user_id: UUID,
    problem_id: UUID,
    submission_data: SubmissionCreate,
) -> Submission:
    """Submit a solution for a problem."""
    problem = await get_problem(db, problem_id, include_hidden=True)
    if not problem:
        raise ValueError("Problem not found")

    # Create submission
    submission = Submission(
        user_id=user_id,
        problem_id=problem_id,
        language=submission_data.language,
        source_code=submission_data.source_code,
        status="pending",
    )
    db.add(submission)
    await db.flush()

    # Run against test cases (in background)
    # For now, we'll run synchronously for simplicity
    test_cases = problem.test_cases
    passed = 0
    total = len(test_cases)
    test_results = []
    max_time = 0
    max_memory = 0

    for tc in test_cases:
        result = await run_code_against_test(
            source_code=submission_data.source_code,
            language=submission_data.language,
            input_data=tc.input_data,
            expected_output=tc.expected_output,
            time_limit_ms=problem.time_limit_ms,
            memory_limit_mb=problem.memory_limit_mb,
        )
        test_results.append({
            "test_case_id": str(tc.id),
            "name": tc.name,
            "passed": result["passed"],
            "execution_time_ms": result["execution_time_ms"],
            "memory_used_mb": result["memory_used_mb"],
            "output": result["output"],
            "error": result["error"],
        })
        if result["passed"]:
            passed += 1
        max_time = max(max_time, result["execution_time_ms"])
        max_memory = max(max_memory, result["memory_used_mb"])

    score = (passed / total * 100) if total > 0 else 0

    submission.status = "accepted" if passed == total else "wrong_answer"
    submission.score = score
    submission.passed_tests = passed
    submission.total_tests = total
    submission.execution_time_ms = max_time
    submission.memory_used_mb = max_memory
    submission.test_results = test_results
    submission.created_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(submission)
    return submission


async def run_code_against_test(
    source_code: str,
    language: str,
    input_data: Dict[str, Any],
    expected_output: Dict[str, Any],
    time_limit_ms: int = 2000,
    memory_limit_mb: int = 256,
) -> Dict[str, Any]:
    """Run code against a single test case."""
    # This would call the execution sandbox
    # Mock implementation for now
    return {
        "passed": True,
        "output": expected_output,
        "error": None,
        "execution_time_ms": 50,
        "memory_used_mb": 10,
    }


async def run_code_against_tests(
    db: AsyncSession,
    problem_id: UUID,
    run_request: RunCodeRequest,
) -> RunCodeResponse:
    """Run code against problem's visible test cases."""
    problem = await get_problem(db, problem_id, include_hidden=True)
    if not problem:
        raise ValueError("Problem not found")

    visible_tests = [tc for tc in problem.test_cases if not tc.is_hidden]
    if not visible_tests:
        visible_tests = problem.test_cases[:1]  # At least one test

    passed = 0
    test_results = []
    max_time = 0
    max_memory = 0
    combined_stdout = ""
    combined_stderr = ""

    for tc in visible_tests:
        result = await run_code_against_test(
            source_code=run_request.source_code,
            language=run_request.language,
            input_data=tc.input_data,
            expected_output=tc.expected_output,
            time_limit_ms=run_request.time_limit_ms or problem.time_limit_ms,
            memory_limit_mb=run_request.memory_limit_mb or problem.memory_limit_mb,
        )
        test_results.append({
            "test_case_id": str(tc.id),
            "name": tc.name,
            "passed": result["passed"],
            "execution_time_ms": result["execution_time_ms"],
            "memory_used_mb": result["memory_used_mb"],
            "output": result["output"],
            "error": result["error"],
        })
        if result["passed"]:
            passed += 1
        max_time = max(max_time, result["execution_time_ms"])
        max_memory = max(max_memory, result["memory_used_mb"])
        combined_stdout += str(result.get("output", "")) + "\\n"
        if result.get("error"):
            combined_stderr += result["error"] + "\\n"

    return RunCodeResponse(
        output=test_results[-1]["output"] if test_results else None,
        error=combined_stderr if combined_stderr else None,
        execution_time_ms=max_time,
        memory_used_mb=max_memory,
        stdout=combined_stdout,
        stderr=combined_stderr,
    )


async def get_submission(
    db: AsyncSession,
    submission_id: UUID,
    user_id: UUID,
) -> Optional[Submission]:
    """Get submission by ID."""
    result = await db.execute(
        select(Submission).where(
            Submission.id == submission_id,
            Submission.user_id == user_id,
        ).options(selectinload(Submission.problem))
    )
    return result.scalar_one_or_none()


async def list_submissions(
    db: AsyncSession,
    user_id: UUID,
    problem_id: UUID,
    page: int = 1,
    page_size: int = 20,
) -> Tuple[List[Submission], int]:
    """List submissions for a problem by user."""
    query = select(Submission).where(
        Submission.user_id == user_id,
        Submission.problem_id == problem_id,
    )

    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar()

    query = query.order_by(Submission.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(query)
    submissions = result.scalars().all()

    return list(submissions), total