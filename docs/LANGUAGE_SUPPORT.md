# Language Support

## Overview

AlgoVerse supports algorithm execution and visualization across multiple programming languages. Each language has a dedicated execution worker with tracing capabilities.

## Supported Languages

| Language | Version | Execution | Tracing | Visualization | Status |
|----------|---------|-----------|---------|---------------|--------|
| Python | 3.11+ | ✅ | ✅ | ✅ | Production |
| JavaScript | Node.js 20+ | ✅ | ✅ | ✅ | Production |
| TypeScript | 5.3+ | ✅ | ✅ | ✅ | Production |
| C++ | C++20 (GCC 13+) | ✅ | ✅ | ✅ | Beta |
| Java | 21 LTS | ✅ | ✅ | ✅ | Beta |
| Dart | 3.3+ | ✅ | ✅ | ✅ | Beta |
| Go | 1.22+ | ✅ | 🟡 | 🟡 | Planned |
| Rust | 1.75+ | ✅ | 🟡 | 🟡 | Planned |
| C | C17 (GCC 13+) | ✅ | 🟡 | 🟡 | Planned |
| C# | .NET 8 | ✅ | 🟡 | 🟡 | Planned |

Legend: ✅ Full support | 🟡 Partial/Planned | ❌ Not supported

## Language-Specific Details

### Python

**Runtime**: CPython 3.11+
**Tracing Mechanism**: `sys.settrace` + bytecode analysis
**Worker**: `services/execution-worker/python/adapter.py`

**Features**:
- Full variable inspection (locals, globals, cell vars)
- Call stack with frame information
- Line-by-line execution tracking
- Memory allocation tracking via `tracemalloc`
- Generator/coroutine support
- Exception tracing

**Limitations**:
- Performance overhead ~10-50x
- Cannot trace C extension modules
- Async/await requires special handling

**Configuration**:
```python
{
  "maxSteps": 100000,
  "maxTimeMs": 30000,
  "captureMemory": true,
  "captureVariables": true,
  "captureCallStack": true,
  "traceBuiltins": false
}
```

### JavaScript/TypeScript

**Runtime**: Node.js 20+ (V8)
**Tracing Mechanism**: Babel AST instrumentation + V8 Inspector Protocol
**Worker**: `services/execution-worker/javascript/adapter.js`

**Features**:
- Source map support for TypeScript
- Async/await and Promise tracking
- Closure variable capture
- Module system support (ESM/CommonJS)
- Web API polyfills (console, setTimeout, fetch)
- Worker threads for isolation

**Limitations**:
- Dynamic `eval`/`Function` not traced
- Native modules (C++ addons) opaque
- JIT optimization may reorder execution

**Configuration**:
```javascript
{
  "maxSteps": 100000,
  "maxTimeMs": 30000,
  "captureMemory": true,
  "captureVariables": true,
  "captureCallStack": true,
  "enableSourceMaps": true,
  "timeout": 30000
}
```

### C++

**Runtime**: GCC 13+ / Clang 17+ (C++20)
**Tracing Mechanism**: Clang LibTooling + compile-time instrumentation
**Worker**: `services/execution-worker/cpp/adapter.cpp`

**Features**:
- Compile-time trace point injection
- Template instantiation tracking
- STL container visualization (vector, map, set, etc.)
- Pointer/memory address tracking
- RAII destructor tracing
- Multi-threaded execution support

**Limitations**:
- Requires recompilation for tracing
- Template metaprogramming complex to trace
- Inline functions may be optimized away
- No runtime reflection

**Build Process**:
```bash
# Instrumented compilation
clang++ -Xclang -load -Xclang libTraceInstrument.so \
  -std=c++20 -O0 -g -o traced_program program.cpp

# Execution with trace output
./traced_program --trace-output=trace.avtrace
```

**Configuration**:
```cpp
{
  "maxSteps": 1000000,
  "maxTimeMs": 60000,
  "maxMemoryBytes": 1073741824,
  "optimizationLevel": "O0",
  "sanitizers": ["address", "undefined"],
  "standard": "c++20"
}
```

### Java

**Runtime**: OpenJDK 21 LTS
**Tracing Mechanism**: Java Agent + ASM bytecode instrumentation
**Worker**: `services/execution-worker/java/adapter.java`

**Features**:
- Full bytecode-level tracing
- JIT compilation awareness
- Garbage collection events
- Thread synchronization tracing
- Collection framework visualization
- Module system (JPMS) support

**Limitations**:
- JIT may optimize away trace points
- Native methods (JNI) not traced
- Reflection-intensive code overhead
- Class loading complexity

**Execution**:
```bash
java -javaagent:trace-agent.jar=config=trace.json \
  -cp . MainClass
```

**Configuration**:
```json
{
  "maxSteps": 1000000,
  "maxTimeMs": 60000,
  "maxMemoryBytes": "1g",
  "traceLevel": "FULL",
  "includePackages": ["com.example.*"],
  "excludePackages": ["java.*", "javax.*", "sun.*"]
}
```

### Dart

**Runtime**: Dart SDK 3.3+ (AOT/JIT)
**Tracing Mechanism**: Dart VM Service + `dart:developer` Timeline
**Worker**: `services/execution-worker/dart/adapter.dart`

**Features**:
- Isolate-based execution
- Flutter widget tree tracing (future)
- Async/await and Stream tracing
- Null safety aware
- Package resolution

**Limitations**:
- AOT compilation limits dynamic tracing
- VM Service requires observatory port
- Flutter engine not available in headless

**Configuration**:
```dart
{
  "maxSteps": 100000,
  "maxTimeMs": 30000,
  "compilationMode": "jit",
  "enableVmService": true,
  "traceAsync": true
}
```

## Algorithm Library Coverage

### By Category

| Category | Algorithms | Languages |
|----------|------------|-----------|
| Sorting | 12 | All |
| Searching | 8 | All |
| Graph | 15 | Python, JS, C++, Java |
| Tree | 10 | Python, JS, C++, Java |
| Dynamic Programming | 12 | Python, JS |
| String | 8 | Python, JS |
| Math | 10 | Python, JS |
| Data Structures | 8 | Python, JS, C++, Java |

### By Language

| Language | Implemented | Planned |
|----------|-------------|---------|
| Python | 73 | 0 |
| JavaScript | 73 | 0 |
| TypeScript | 73 | 0 |
| C++ | 45 | 28 |
| Java | 45 | 28 |
| Dart | 35 | 38 |

## Adding New Language Support

### 1. Create Execution Worker

```
services/execution-worker/<language>/
├── adapter.<ext>       # Main adapter
├── tracer.<ext>        # Tracing implementation
├── requirements.txt    # Dependencies
└── Dockerfile          # Container image
```

### 2. Implement Trace Adapter

Required interface:
```python
class LanguageAdapter:
    async def execute(self, code: str, input_data: dict, config: dict) -> TraceResult:
        """Execute code and return trace."""
    
    async def validate(self, code: str) -> ValidationResult:
        """Validate syntax without execution."""
    
    def get_supported_features(self) -> FeatureSet:
        """Return supported tracing features."""
```

### 3. Register in Orchestrator

Add to `services/execution-orchestrator/src/registry.ts`:

```typescript
registry.register('newlang', {
  workerImage: 'algoverse/worker-newlang:latest',
  adapter: new NewLangAdapter(),
  fileExtensions: ['.nl'],
  mimeType: 'text/x-newlang',
});
```

### 4. Add Test Coverage

Create trace contract tests in `tests/trace-contracts/`:

```python
def test_newlang_basic_trace():
    trace = execute_newlang("print('hello')")
    assert trace.metadata.language == "newlang"
    assert any(e.type == "output_write" for e in trace.events)
```

## Performance Characteristics

| Language | Overhead | Memory | Startup | Best For |
|----------|----------|--------|---------|----------|
| Python | 10-50x | +50% | Fast | Prototyping, education |
| JavaScript | 5-20x | +30% | Fast | Web algorithms, visualization |
| C++ | 2-5x | +20% | Slow (compile) | Performance-critical, systems |
| Java | 3-10x | +40% | Medium | Enterprise, teaching |
| Dart | 5-15x | +25% | Fast | Flutter, mobile |

## Future Language Roadmap

1. **Go** (Q2 2024): Runtime instrumentation via `go:linkname`
2. **Rust** (Q3 2024): Procedural macros + MIR instrumentation
3. **C** (Q3 2024): Clang LibTooling (similar to C++)
4. **C#** (Q4 2024): Roslyn analyzers + IL rewriting
5. **WebAssembly** (2025): Wasmtime/Wasmer with custom instrumentation
