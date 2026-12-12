"""
Database Seed Data for Development
"""
import uuid
from datetime import datetime, timezone
from passlib.context import CryptContext

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.user import User, UserRole
from app.models.project import Project, ProjectCollaborator, CollaboratorRole
from app.models.run import ExecutionRun, ExecutionStatus, TriggerType
from app.models.trace import Trace, TraceFrame, TraceEvent

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


async def seed_database(db: AsyncSession) -> None:
    """Seed database with development data."""
    # Check if already seeded
    result = await db.execute(select(User).where(User.email == "demo@algoverse.dev"))
    if result.scalar_one_or_none():
        print("Database already seeded")
        return

    print("Seeding database...")

    # Create demo user
    demo_user = User(
        id=uuid.UUID("11111111-1111-1111-1111-111111111111"),
        email="demo@algoverse.dev",
        username="demo",
        hashed_password=pwd_context.hash("demo1234"),
        full_name="Demo User",
        role=UserRole.USER,
        is_email_verified=True,
        is_active=True,
        preferences={
            "theme": "system",
            "language": "en",
            "editorTheme": "vs-dark",
            "fontSize": 14,
            "animationsEnabled": True,
            "soundEnabled": True,
            "notifications": {
                "email": True,
                "push": True,
                "inApp": True,
                "marketing": False,
                "security": True,
                "updates": True,
            },
        },
    )
    db.add(demo_user)

    # Create admin user
    admin_user = User(
        id=uuid.UUID("22222222-2222-2222-2222-222222222222"),
        email="admin@algoverse.dev",
        username="admin",
        hashed_password=pwd_context.hash("admin1234"),
        full_name="Admin User",
        role=UserRole.ADMIN,
        is_email_verified=True,
        is_active=True,
    )
    db.add(admin_user)

    # Create instructor user
    instructor_user = User(
        id=uuid.UUID("33333333-3333-3333-3333-333333333333"),
        email="instructor@algoverse.dev",
        username="instructor",
        hashed_password=pwd_context.hash("instructor1234"),
        full_name="Instructor User",
        role=UserRole.INSTRUCTOR,
        is_email_verified=True,
        is_active=True,
    )
    db.add(instructor_user)

    await db.flush()

    # Create sample projects
    projects = [
        Project(
            id=uuid.UUID("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"),
            name="Quick Sort Visualization",
            description="Interactive visualization of Quick Sort algorithm with step-by-step execution",
            algorithm_id="quick-sort",
            algorithm_name="Quick Sort",
            language="python",
            source_code="""def quick_sort(arr, low=0, high=None):
    if high is None:
        high = len(arr) - 1

    if low < high:
        # Partition the array
        pivot_index = partition(arr, low, high)

        # Recursively sort elements before and after partition
        quick_sort(arr, low, pivot_index - 1)
        quick_sort(arr, pivot_index + 1, high)

    return arr


def partition(arr, low, high):
    pivot = arr[high]
    i = low - 1

    for j in range(low, high):
        if arr[j] <= pivot:
            i += 1
            arr[i], arr[j] = arr[j], arr[i]

    arr[i + 1], arr[high] = arr[high], arr[i + 1]
    return i + 1


# Example usage
if __name__ == "__main__":
    arr = [64, 34, 25, 12, 22, 11, 90]
    print("Original array:", arr)
    quick_sort(arr)
    print("Sorted array:", arr)""",
            input_data={"array": [64, 34, 25, 12, 22, 11, 90]},
            is_public=True,
            is_template=True,
            tags=["sorting", "divide-and-conquer", "python"],
            owner_id=demo_user.id,
        ),
        Project(
            id=uuid.UUID("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb"),
            name="Binary Search Tree Operations",
            description="Visualize BST insert, search, delete operations",
            algorithm_id="bst-operations",
            algorithm_name="Binary Search Tree",
            language="javascript",
            source_code="""class TreeNode {
    constructor(value) {
        this.value = value;
        this.left = null;
        this.right = null;
    }
}

class BinarySearchTree {
    constructor() {
        this.root = null;
    }

    insert(value) {
        const newNode = new TreeNode(value);
        if (!this.root) {
            this.root = newNode;
            return this;
        }

        let current = this.root;
        while (true) {
            if (value === current.value) return undefined;
            if (value < current.value) {
                if (!current.left) {
                    current.left = newNode;
                    return this;
                }
                current = current.left;
            } else {
                if (!current.right) {
                    current.right = newNode;
                    return this;
                }
                current = current.right;
            }
        }
    }

    find(value) {
        if (!this.root) return false;
        let current = this.root;
        while (current) {
            if (value === current.value) return true;
            if (value < current.value) {
                current = current.left;
            } else {
                current = current.right;
            }
        }
        return false;
    }

    // In-order traversal
    inOrder() {
        const result = [];
        const traverse = (node) => {
            if (node) {
                traverse(node.left);
                result.push(node.value);
                traverse(node.right);
            }
        };
        traverse(this.root);
        return result;
    }
}

// Example usage
const bst = new BinarySearchTree();
bst.insert(10);
bst.insert(5);
bst.insert(15);
bst.insert(3);
bst.insert(7);
console.log("In-order:", bst.inOrder());""",
            input_data={"operations": ["insert", 10, "insert", 5, "insert", 15, "find", 7]},
            is_public=True,
            tags=["data-structure", "tree", "javascript"],
            owner_id=demo_user.id,
        ),
        Project(
            id=uuid.UUID("cccccccc-cccc-cccc-cccc-cccccccccccc"),
            name="Dijkstra Shortest Path",
            description="Find shortest path in weighted graph using Dijkstra algorithm",
            algorithm_id="dijkstra",
            algorithm_name="Dijkstra Algorithm",
            language="python",
            source_code="""import heapq


def dijkstra(graph, start):
    """
    Find shortest paths from start node to all other nodes.

    Args:
        graph: Dict of {node: {neighbor: weight}}
        start: Starting node

    Returns:
        Dict of {node: distance}
    """
    distances = {node: float('inf') for node in graph}
    distances[start] = 0
    visited = set()
    pq = [(0, start)]

    while pq:
        current_dist, current_node = heapq.heappop(pq)

        if current_node in visited:
            continue

        visited.add(current_node)

        for neighbor, weight in graph[current_node].items():
            distance = current_dist + weight
            if distance < distances[neighbor]:
                distances[neighbor] = distance
                heapq.heappush(pq, (distance, neighbor))

    return distances


# Example graph
graph = {
    'A': {'B': 4, 'C': 2},
    'B': {'A': 4, 'C': 1, 'D': 5},
    'C': {'A': 2, 'B': 1, 'D': 8, 'E': 10},
    'D': {'B': 5, 'C': 8, 'E': 2, 'F': 6},
    'E': {'C': 10, 'D': 2, 'F': 2},
    'F': {'D': 6, 'E': 2},
}

if __name__ == "__main__":
    distances = dijkstra(graph, 'A')
    print("Shortest distances from A:", distances)""",
            input_data={"graph": {
                "A": {"B": 4, "C": 2},
                "B": {"A": 4, "C": 1, "D": 5},
                "C": {"A": 2, "B": 1, "D": 8, "E": 10},
                "D": {"B": 5, "C": 8, "E": 2, "F": 6},
                "E": {"C": 10, "D": 2, "F": 2},
                "F": {"D": 6, "E": 2}
            }, "start": "A"},
            is_public=True,
            tags=["graph", "shortest-path", "python"],
            owner_id=instructor_user.id,
        ),
    ]

    for project in projects:
        db.add(project)

    await db.flush()

    # Add collaborators
    collaborator = ProjectCollaborator(
        project_id=projects[0].id,
        user_id=instructor_user.id,
        role=CollaboratorRole.EDITOR,
        added_by_id=demo_user.id,
    )
    db.add(collaborator)

    # Create sample execution runs
    runs = [
        ExecutionRun(
            id=uuid.UUID("dddddddd-dddd-dddd-dddd-dddddddddddd"),
            project_id=projects[0].id,
            user_id=demo_user.id,
            status=ExecutionStatus.COMPLETED,
            language="python",
            source_code=projects[0].source_code,
            input_data=projects[0].input_data,
            output_data={"sorted": [11, 12, 22, 25, 34, 64, 90]},
            trace_id="trace-quick-sort-001",
            frame_count=45,
            max_call_depth=8,
            peak_memory_bytes=2048000,
            cpu_time_ms=12,
            wall_time_ms=15,
            triggered_by=TriggerType.MANUAL,
            started_at=datetime.now(timezone.utc),
            completed_at=datetime.now(timezone.utc),
        ),
        ExecutionRun(
            id=uuid.UUID("eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee"),
            project_id=projects[1].id,
            user_id=demo_user.id,
            status=ExecutionStatus.COMPLETED,
            language="javascript",
            source_code=projects[1].source_code,
            input_data=projects[1].input_data,
            output_data={"result": True, "inOrder": [3, 5, 7, 10, 15]},
            trace_id="trace-bst-001",
            frame_count=32,
            max_call_depth=5,
            peak_memory_bytes=1536000,
            cpu_time_ms=8,
            wall_time_ms=10,
            triggered_by=TriggerType.MANUAL,
            started_at=datetime.now(timezone.utc),
            completed_at=datetime.now(timezone.utc),
        ),
    ]

    for run in runs:
        db.add(run)

    await db.flush()

    # Create sample traces
    traces = [
        Trace(
            id=uuid.UUID("ffffffff-ffff-ffff-ffff-ffffffffffff"),
            trace_id="trace-quick-sort-001",
            run_id=runs[0].id,
            name="Quick Sort Execution",
            algorithm_name="Quick Sort",
            algorithm_category="sorting",
            time_complexity="O(n log n) average, O(n²) worst",
            space_complexity="O(log n) average",
            language="python",
            language_version="3.11",
            source_code=projects[0].source_code,
            input_data=projects[0].input_data,
            config={
                "maxSteps": 1000,
                "maxTimeMs": 5000,
                "captureMemory": True,
                "captureVariables": True,
                "captureCallStack": True,
            },
            environment={
                "os": "Linux",
                "arch": "x86_64",
                "runtime": "CPython",
                "runtimeVersion": "3.11.0",
                "cpuCores": 4,
                "totalMemoryBytes": 8589934592,
            },
            frame_count=45,
            total_duration_ns=15000000,
            peak_memory_bytes=2048000,
            max_call_depth=8,
            tags=["demo", "sorting"],
        ),
        Trace(
            id=uuid.UUID("aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee"),
            trace_id="trace-bst-001",
            run_id=runs[1].id,
            name="BST Operations",
            algorithm_name="Binary Search Tree",
            algorithm_category="data-structure",
            time_complexity="O(log n) average, O(n) worst",
            space_complexity="O(n)",
            language="javascript",
            language_version="ES2022",
            source_code=projects[1].source_code,
            input_data=projects[1].input_data,
            config={
                "maxSteps": 1000,
                "maxTimeMs": 5000,
                "captureMemory": True,
                "captureVariables": True,
                "captureCallStack": True,
            },
            environment={
                "os": "Linux",
                "arch": "x86_64",
                "runtime": "Node.js",
                "runtimeVersion": "20.0.0",
                "cpuCores": 4,
                "totalMemoryBytes": 8589934592,
            },
            frame_count=32,
            total_duration_ns=10000000,
            peak_memory_bytes=1536000,
            max_call_depth=5,
            tags=["demo", "data-structure"],
        ),
    ]

    for trace in traces:
        db.add(trace)

    await db.flush()

    # Create sample trace frames
    frames = [
        TraceFrame(
            trace_id=traces[0].id,
            frame_id=0,
            timestamp=datetime.now(timezone.utc),
            relative_time_ns=0,
            location_file="quick_sort.py",
            location_line=1,
            location_column=1,
            location_function="quick_sort",
            call_stack=[{"function": "quick_sort", "line": 1}],
            variables={"arr": [64, 34, 25, 12, 22, 11, 90], "low": 0, "high": 6},
            highlights={"nodes": [], "edges": [], "variables": [{"variableId": "arr", "name": "arr", "type": "read", "value": {"type": "array", "value": [64, 34, 25, 12, 22, 11, 90]}}], "lines": [{"location": {"file": "quick_sort.py", "line": 1, "column": 1}, "type": "current"}], "annotations": []},
            metrics={"durationNs": 100000, "memoryBytes": 1024000, "cpuTimeNs": 50000},
        ),
        TraceFrame(
            trace_id=traces[0].id,
            frame_id=1,
            timestamp=datetime.now(timezone.utc),
            relative_time_ns=100000,
            location_file="quick_sort.py",
            location_line=10,
            location_column=5,
            location_function="partition",
            call_stack=[{"function": "quick_sort", "line": 7}, {"function": "partition", "line": 10}],
            variables={"arr": [64, 34, 25, 12, 22, 11, 90], "low": 0, "high": 6, "pivot": 90, "i": -1},
            highlights={"nodes": [], "edges": [], "variables": [{"variableId": "pivot", "name": "pivot", "type": "write", "value": {"type": "number", "value": 90}}], "lines": [{"location": {"file": "quick_sort.py", "line": 10}, "type": "current"}], "annotations": []},
            metrics={"durationNs": 200000, "memoryBytes": 1100000, "cpuTimeNs": 150000},
        ),
    ]

    for frame in frames:
        db.add(frame)

    # Create sample trace events
    events = [
        TraceEvent(
            trace_id=traces[0].id,
            frame_id=0,
            event_type="frame_start",
            timestamp_ns=0,
            wall_time=datetime.now(timezone.utc),
            data={"location": {"file": "quick_sort.py", "line": 1, "column": 1}, "callDepth": 0},
        ),
        TraceEvent(
            trace_id=traces[0].id,
            frame_id=0,
            event_type="function_call",
            timestamp_ns=50000,
            wall_time=datetime.now(timezone.utc),
            data={"function": "quick_sort", "callFrameId": 1, "args": [{"type": "array", "value": [64, 34, 25, 12, 22, 11, 90]}, {"type": "number", "value": 0}, {"type": "number", "value": 6}], "callSite": {"file": "quick_sort.py", "line": 1, "column": 1}},
        ),
        TraceEvent(
            trace_id=traces[0].id,
            frame_id=1,
            event_type="function_call",
            timestamp_ns=150000,
            wall_time=datetime.now(timezone.utc),
            data={"function": "partition", "callFrameId": 2, "args": [{"type": "array", "value": [64, 34, 25, 12, 22, 11, 90]}, {"type": "number", "value": 0}, {"type": "number", "value": 6}], "callSite": {"file": "quick_sort.py", "line": 7, "column": 5}},
        ),
    ]

    for event in events:
        db.add(event)

    await db.commit()
    print("Database seeded successfully!")


if __name__ == "__main__":
    import asyncio
    from app.core.database import init_db, get_session

    async def main():
        await init_db()
        async with get_session() as session:
            await seed_database(session)

    asyncio.run(main())
