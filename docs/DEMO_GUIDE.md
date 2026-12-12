# AlgoVerse Demo Guide

## Quick Start Demo (5 minutes)

### Prerequisites
- Docker & Docker Compose installed
- Git installed
- 8GB+ RAM available

### 1. Clone & Start
```bash
git clone https://github.com/algoverse/algoverse.git
cd algoverse
docker-compose -f infrastructure/docker/docker-compose.yml up -d
```

### 2. Access Points
| Service | URL | Credentials |
|---------|-----|-------------|
| Web App | http://localhost:3000 | demo@algoverse.dev / demo1234 |
| API Docs | http://localhost:8000/docs | - |
| Grafana | http://localhost:3001 | admin / admin |
| Prometheus | http://localhost:9090 | - |

### 3. First Algorithm Visualization
1. Login at http://localhost:3000
2. Click "New Project" → Select "Quick Sort" template
3. Click "Run" → Watch real-time visualization
4. Use slider to step through execution
5. Click "Debug" for step-by-step with call stack

---

## Feature Demos

### 1. Algorithm Laboratory
**URL**: `/laboratory`

Interactive experimentation environment:
- Modify algorithm parameters in real-time
- Compare multiple algorithms side-by-side
- Custom input generation
- Export visualizations as GIF/MP4

**Demo Script**:
```
1. Open Laboratory
2. Select "Sorting Algorithms" category
3. Choose "Quick Sort" vs "Merge Sort"
4. Generate random array of 50 elements
5. Run both simultaneously
6. Observe different partitioning strategies
7. Export comparison as GIF
```

### 2. AI Mentor
**URL**: `/mentor`

AI-powered tutoring:
- Ask questions about current algorithm
- Get step-by-step explanations
- Request hints (progressive disclosure)
- Code review with suggestions

**Demo Script**:
```
1. Open a Quick Sort project
2. Click "Mentor" tab
3. Ask: "Why is pivot selection important?"
4. Ask: "Give me a hint for the partition function"
5. Request: "Explain the time complexity"
6. Click "Review my code" after modification
```

### 3. Debugger View
**URL**: `/debugger/:runId`

Time-travel debugging:
- Step forward/backward through execution
- Inspect variables at any frame
- Call stack visualization
- Conditional breakpoints
- Memory inspection

**Demo Script**:
```
1. Run a Quick Sort execution
2. Click "Debug" button
3. Set breakpoint at partition function
4. Step through recursive calls
5. Watch variable "pivot" change
6. Use "Jump to frame" for specific iteration
7. Inspect call stack depth
```

### 4. Practice Arena
**URL**: `/practice`

Gamified algorithm challenges:
- Timed problems with test cases
- Progressive hints
- Leaderboards
- Streak tracking

**Demo Script**:
```
1. Open Practice
2. Select "Easy" → "Two Sum"
3. Read problem statement
4. Write solution in editor
5. Run sample tests
6. Submit for evaluation
6. View solution explanation
```

### 5. Analytics Dashboard
**URL**: `/analytics`

Learning insights:
- Skill radar chart
- Problem-solving heatmap
- Time distribution
- Language proficiency
- Streak calendar

**Demo Script**:
```
1. Open Analytics
2. View "Skill Radar" - see sorting strength
3. Check "Heatmap" - daily activity
4. Review "Language Proficiency"
5. Export PDF report
```

---

## Advanced Demos

### Multi-Language Execution
Show same algorithm in different languages:

```bash
# Quick Sort in Python
docker exec -it algoverse-worker python /workspace/examples/quick_sort.py

# Quick Sort in JavaScript
docker exec -it algoverse-worker node /workspace/examples/quick_sort.js

# Quick Sort in C++
docker exec -it algoverse-worker /workspace/examples/quick_sort_cpp

# Compare traces
diff trace_python.avtrace trace_js.avtrace
```

### Real-Time Collaboration (Future)
```
1. Open project in two browsers
2. Share collaboration link
3. Edit code simultaneously
4. See cursors and selections
5. Run together, compare traces
```

### Custom Algorithm Submission
```python
# 1. Create new algorithm file
cat > my_algorithm.py << 'EOF'
@algorithm(
    name="Custom Merge Sort",
    category="sorting",
    complexity="O(n log n)"
)
def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right)

def merge(left, right):
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    result.extend(left[i:])
    result.extend(right[j:])
    return result
EOF

# 2. Submit via API
curl -X POST http://localhost:8000/api/v1/algorithms \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@my_algorithm.py"
```

### Trace Protocol Exploration
```bash
# Download trace
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8000/api/v1/traces/trace-quick-sort-001/download \
  -o trace.avtrace

# Inspect with CLI tool
avtrace inspect trace.avtrace --summary
avtrace frames trace.avtrace --from 10 --to 20
avtrace events trace.avtrace --type variable_assign
avtrace export trace.avtrace --format json --output trace.json

# Visualize in Python
python -c "
from algoverse.trace_schema import TraceDocument
import json
with open('trace.json') as f:
    trace = TraceDocument.model_validate_json(f.read())
print(f'Frames: {len(trace.frames)}')
print(f'Events: {len(trace.events)}')
print(f'Algorithm: {trace.metadata.algorithm.name}')
"
```

---

## Demo Scenarios for Different Audiences

### For Students
**Focus**: Learning, visualization, practice
1. Start with "Two Sum" challenge
2. Use Mentor for hints
3. Visualize solution execution
4. Complete learning path module

### For Educators
**Focus**: Content creation, classroom management
1. Create custom algorithm template
2. Build learning path
3. Set up classroom (future)
4. Monitor student progress (future)

### For Developers
**Focus**: API, integration, customization
1. Explore API docs at `/docs`
2. Generate TypeScript client
3. Build custom visualization
4. Contribute algorithm to library

### For Researchers
**Focus**: Trace analysis, experimentation
1. Export traces in JSON/CSV
2. Analyze with Python/R/Julia
3. Compare algorithm variants
4. Publish findings with trace data

---

## Troubleshooting Demo Issues

| Issue | Solution |
|-------|----------|
| Services won't start | `docker-compose down -v && docker-compose up -d` |
| Web app blank | Check browser console, verify API_URL in .env |
| Execution timeout | Increase `maxTimeMs` in execution config |
| Trace not loading | Check WebSocket connection, verify token |
| Database errors | `docker-compose exec postgres pg_isready` |
| Out of memory | Reduce worker concurrency, increase Docker memory |

### Reset Demo Environment
```bash
# Full reset
docker-compose -f infrastructure/docker/docker-compose.yml down -v
docker-compose -f infrastructure/docker/docker-compose.yml up -d

# Wait for health checks
watch -n 2 'docker-compose -f infrastructure/docker/docker-compose.yml ps'
```

---

## Demo Data

Pre-seeded data includes:
- **3 Users**: demo, admin, instructor
- **3 Projects**: Quick Sort, BST, Dijkstra
- **2 Executions**: Completed runs with traces
- **Sample Traces**: Full execution traces with frames/events
- **Algorithms**: 10+ curated algorithms
- **Challenges**: 5 practice problems
- **Learning Path**: "Sorting Fundamentals" (3 modules)

### Custom Demo Data
```bash
# Add your own algorithms
docker-compose exec api python -m scripts.seed_custom_algorithms

# Load specific traces
docker-compose exec api python -m scripts.load_trace fixtures/traces/my_trace.avtrace
```

---

## Performance Benchmarks (Demo Hardware)

| Operation | Time | Notes |
|-----------|------|-------|
| Start all services | ~60s | First run pulls images |
| Quick Sort (n=1000) | ~200ms | Python, traced |
| Trace generation | ~50ms | 1000 frames |
| WebSocket latency | ~10ms | Local network |
| API response (cached) | ~5ms | Redis cache hit |
| Database query | ~2ms | Indexed lookup |

---

## Next Steps After Demo

1. **Explore Codebase**: `apps/web/src`, `services/api/app`
2. **Add Algorithm**: Contribute to `@algoverse/algorithm-library`
3. **Custom Visualization**: Build with `@algoverse/visualization-engine`
4. **Mobile App**: Open `apps/mobile` in VS Code + Flutter
5. **Deploy**: Use `infrastructure/deployment` Helm charts
6. **Join Community**: Discord, GitHub Discussions

---

## Support During Demo

- **Issues**: GitHub Issues (demo-friendly labels)
- **Chat**: Discord #demo-support
- **Email**: demo@algoverse.dev
- **Docs**: This guide + `/docs` folder
