# AlgoVerse Trace Protocol v1.0

## Overview

The AlgoVerse Trace Protocol (ATP) is a standardized format for capturing, storing, and streaming algorithm execution traces across multiple programming languages. It enables consistent visualization, debugging, and analysis of algorithm behavior regardless of implementation language.

## Design Goals

1. **Language Agnostic**: Works with Python, JavaScript, C++, Java, Dart, Go, Rust, C, C#
2. **Streaming Friendly**: JSON Lines format for real-time processing
3. **Structured**: Well-defined schema with validation
4. **Extensible**: Custom events and metadata support
5. **Efficient**: Compact representation, compression support
6. **Replayable**: Complete execution reconstruction

## Format Specification

### File Format

Trace files use the `.avtrace` extension with the following structure:

```
AVTR                    # Magic bytes (4 bytes)
01 00                   # Version (2 bytes, big-endian)
{JSON metadata}         # TraceMetadata as JSON
\n                      # Newline separator
{JSON Lines events}     # TraceEvent objects, one per line
```

### Magic Bytes

```
Offset: 0x00
Bytes:  41 56 54 52  (ASCII "AVTR")
```

### Version

```
Offset: 0x04
Format: Big-endian uint16
Current: 0x0100 (v1.0)
```

### MIME Type

```
application/vnd.algoverse.trace+json
```

## Data Model

### TraceMetadata

```json
{
  "version": "1.0.0",
  "traceId": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Quick Sort Execution",
  "algorithm": {
    "name": "Quick Sort",
    "category": "sorting",
    "timeComplexity": "O(n log n) average",
    "spaceComplexity": "O(log n) average",
    "variant": "Lomuto partition"
  },
  "language": "python",
  "languageVersion": "3.11.0",
  "sourceCode": "def quick_sort(...): ...",
  "input": {
    "size": 7,
    "data": [64, 34, 25, 12, 22, 11, 90],
    "description": "Random array of integers",
    "seed": 42
  },
  "config": {
    "maxSteps": 10000,
    "maxTimeMs": 30000,
    "maxMemoryBytes": 536870912,
    "captureMemory": true,
    "captureVariables": true,
    "captureCallStack": true,
    "samplingRate": 1.0
  },
  "environment": {
    "os": "Linux",
    "osVersion": "6.5.0",
    "arch": "x86_64",
    "runtime": "CPython",
    "runtimeVersion": "3.11.0",
    "cpuCores": 8,
    "totalMemoryBytes": 17179869184,
    "workerVersion": "1.0.0"
  },
  "createdAt": "2024-01-15T10:30:00.000Z",
  "completedAt": "2024-01-15T10:30:00.015Z",
  "totalDurationNs": 15000000,
  "frameCount": 142,
  "maxCallDepth": 8,
  "peakMemoryBytes": 2048000,
  "tags": ["demo", "sorting"]
}
```

### TraceEvent

Each event is a JSON object with required fields:

```json
{
  "type": "variable_assign",
  "frameId": 42,
  "timestamp": 15000000,
  "wallTime": "2024-01-15T10:30:00.015Z",
  "variableId": "var_123",
  "name": "pivot",
  "value": {"type": "number", "value": 90},
  "location": {"file": "sort.py", "line": 10, "column": 5}
}
```

#### Required Fields

| Field | Type | Description |
|-------|------|-------------|
| `type` | string | Event type discriminator |
| `frameId` | integer | Sequential frame number (0-indexed) |
| `timestamp` | integer | Nanoseconds since trace start |
| `wallTime` | string | ISO 8601 timestamp with microseconds |

#### Event Types

##### Frame Events

| Type | Description | Additional Fields |
|------|-------------|-------------------|
| `frame_start` | New execution frame begins | `location`, `callDepth` |
| `frame_end` | Frame completes | `durationNs`, `completed` |

##### Control Flow

| Type | Description | Additional Fields |
|------|-------------|-------------------|
| `step` | Generic step execution | `location`, `description` |
| `jump` | Control flow jump | `target`, `condition`, `taken` |
| `branch_taken` | Conditional branch taken | `location`, `condition` |
| `branch_not_taken` | Conditional branch not taken | `location`, `condition` |
| `loop_enter` | Loop iteration starts | `location`, `iteration` |
| `loop_continue` | Loop continues | `location`, `iteration` |
| `loop_exit` | Loop terminates | `location`, `iterations` |
| `function_call` | Function invoked | `function`, `callFrameId`, `args`, `callSite`, `definition` |
| `function_return` | Function returns | `callFrameId`, `returnValue`, `location` |
| `function_throw` | Function throws | `callFrameId`, `exception`, `location` |
| `return` | Return statement | `value`, `location` |
| `yield` | Generator yield | `value`, `location` |
| `await` | Async await | `location` |

##### Variable Operations

| Type | Description | Additional Fields |
|------|-------------|-------------------|
| `variable_declare` | Variable declared | `variableId`, `name`, `type`, `value`, `scopeLevel`, `location`, `isConst` |
| `variable_assign` | Variable assigned | `variableId`, `name`, `previousValue`, `value`, `location` |
| `variable_read` | Variable read | `variableId`, `name`, `value`, `location` |
| `variable_delete` | Variable deleted | `variableId`, `name`, `location` |
| `variable_scope_enter` | New scope entered | `scopeLevel`, `location` |
| `variable_scope_exit` | Scope exited | `scopeLevel`, `location` |

##### Memory Operations

| Type | Description | Additional Fields |
|------|-------------|-------------------|
| `memory_alloc` | Memory allocated | `address`, `size`, `allocType`, `variableId` |
| `memory_free` | Memory freed | `address`, `size` |
| `memory_read` | Memory read | `address`, `size`, `value` |
| `memory_write` | Memory written | `address`, `size`, `value` |
| `gc_start` | GC cycle starts | `generation` |
| `gc_end` | GC cycle ends | `durationNs`, `freedBytes` |

##### Data Structure Operations

| Type | Description | Additional Fields |
|------|-------------|-------------------|
| `array_access` | Array element accessed | `arrayId`, `index`, `value`, `operation` |
| `array_modify` | Array modified | `arrayId`, `index`, `previousValue`, `newValue`, `operation` |
| `object_create` | Object created | `objectId`, `typeName`, `properties` |
| `object_property_get` | Property read | `objectId`, `property`, `value` |
| `object_property_set` | Property written | `objectId`, `property`, `previousValue`, `newValue` |
| `map_get` | Map get | `mapId`, `key`, `value` |
| `map_set` | Map set | `mapId`, `key`, `previousValue`, `newValue` |
| `map_delete` | Map delete | `mapId`, `key` |
| `set_add` | Set add | `setId`, `value` |
| `set_delete` | Set delete | `setId`, `value` |
| `set_has` | Set has | `setId`, `value`, `result` |

##### Visualization Hints

| Type | Description | Additional Fields |
|------|-------------|-------------------|
| `highlight_node` | Graph/tree node highlight | `nodeId`, `highlightType`, `color`, `duration` |
| `highlight_edge` | Graph/tree edge highlight | `sourceId`, `targetId`, `highlightType`, `color`, `duration` |
| `highlight_variable` | Variable highlight | `variableId`, `highlightType`, `duration` |
| `highlight_line` | Source line highlight | `location`, `highlightType`, `duration` |
| `annotation` | Text annotation | `text`, `annotationType`, `variableIds`, `nodeIds`, `duration` |
| `milestone` | Progress milestone | `name`, `description`, `progress`, `metadata` |

##### Algorithm-Specific Events

| Type | Description | Additional Fields |
|------|-------------|-------------------|
| `compare` | Value comparison | `left`, `right`, `operator`, `result`, `location` |
| `swap` | Element swap | `first`, `second`, `location` |
| `partition` | Array partition | `arrayId`, `pivotIndex`, `pivotValue`, `left`, `right`, `partitionIndex`, `location` |
| `merge` | Array merge | `arrayId`, `left`, `right`, `merged`, `location` |

##### I/O Operations

| Type | Description | Additional Fields |
|------|-------------|-------------------|
| `input_read` | Input read | `source`, `value` |
| `output_write` | Output written | `destination`, `value` |

##### Diagnostic Events

| Type | Description | Additional Fields |
|------|-------------|-------------------|
| `error` | Error occurred | `message`, `code`, `stack`, `severity`, `location` |
| `warning` | Warning | `message`, `code`, `location` |
| `log` | Log message | `level`, `message`, `data` |
| `checkpoint` | Save point | `checkpointId`, `description` |
| `custom` | Custom event | `eventName`, `payload` |

### VariableValue

```json
{
  "type": "number",
  "value": 42,
  "display": "42",
  "typeName": "int"
}
```

#### Type Classification

| Type | Description |
|------|-------------|
| `undefined` | Undefined value |
| `null` | Null value |
| `boolean` | Boolean |
| `number` | Integer or float |
| `bigint` | Arbitrary precision integer |
| `string` | String |
| `symbol` | Symbol |
| `function` | Function/closure |
| `array` | Array/list |
| `object` | Plain object |
| `map` | Map/dictionary |
| `set` | Set |
| `weakmap` | WeakMap |
| `weakset` | WeakSet |
| `date` | Date/time |
| `regexp` | Regular expression |
| `error` | Error/exception |
| `promise` | Promise/future |
| `generator` | Generator |
| `iterator` | Iterator |
| `typedarray` | TypedArray (JS) |
| `arraybuffer` | ArrayBuffer |
| `dataview` | DataView |
| `class` | Class definition |
| `module` | Module |
| `custom` | Language-specific |

### SourceLocation

```json
{
  "file": "algorithms/sort.py",
  "line": 10,
  "column": 5,
  "function": "partition",
  "snippet": "    pivot = arr[high]"
}
```

## Language-Specific Mappings

### Python

| ATP Event | Python Mechanism |
|-----------|------------------|
| `frame_start` | `sys.settrace` line event |
| `variable_assign` | `frame.f_locals` changes |
| `function_call` | `call` event |
| `function_return` | `return` event |
| `compare` | `COMPARE_OP` bytecode |
| `array_access` | `BINARY_SUBSCR` bytecode |

### JavaScript/TypeScript

| ATP Event | JS Mechanism |
|-----------|--------------|
| `frame_start` | Babel instrumentation |
| `variable_assign` | Proxy/Object.defineProperty |
| `function_call` | Wrapper functions |
| `compare` | Instrumented operators |

### C++

| ATP Event | C++ Mechanism |
|-----------|---------------|
| `frame_start` | Clang LibTooling |
| `variable_assign` | AST instrumentation |
| `function_call` | Function entry probes |
| `memory_alloc` | `new`/`malloc` interception |

### Java

| ATP Event | Java Mechanism |
|-----------|----------------|
| `frame_start` | Java Agent (JVMTI) |
| `variable_assign` | Bytecode instrumentation (ASM) |
| `function_call` | Method entry events |
| `compare` | `IF_ICMP*` bytecode |

### Dart

| ATP Event | Dart Mechanism |
|-----------|----------------|
| `frame_start` | Dart VM Service |
| `variable_assign` | VM Service evaluation |
| `function_call` | VM Service breakpoints |

## Compression

Traces can be compressed using:

| Algorithm | Extension | Description |
|-----------|-----------|-------------|
| None | `.avtrace` | Uncompressed JSON Lines |
| gzip | `.avtrace.gz` | Standard gzip |
| zstd | `.avtrace.zst` | Zstandard (recommended) |

## Validation

### JSON Schema

All events validate against schemas in `@algoverse/trace-schema` package.

```typescript
import { schemas, eventSchemaMap } from '@algoverse/trace-schema';
import Ajv from 'ajv';

const ajv = new Ajv();
const validate = ajv.compile(schemas.TraceEvent);

if (!validate(event)) {
  console.error(validate.errors);
}
```

### TypeScript Types

```typescript
import { TraceEvent, TraceMetadata, TraceDocument } from '@algoverse/trace-schema';

const trace: TraceDocument = {
  metadata: metadata,
  events: events,
  frames: frames,
};
```

## Versioning

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2024-01-15 | Initial release |

### Compatibility Rules

- **Patch** (1.0.x): Bug fixes, backward compatible
- **Minor** (1.x.0): New event types, optional fields, backward compatible
- **Major** (x.0.0): Breaking changes, new format

## Examples

### Minimal Trace

```json
{"version":"1.0.0","traceId":"abc","name":"Test","algorithm":{"name":"Test","category":"other","timeComplexity":"O(1)","spaceComplexity":"O(1)"},"language":"python","languageVersion":"3.11","sourceCode":"pass","input":{"size":0,"data":{}},"config":{},"environment":{"os":"Linux","osVersion":"","arch":"","runtime":"","runtimeVersion":"","cpuCores":1,"totalMemoryBytes":0,"workerVersion":"1.0"},"createdAt":"2024-01-15T10:30:00Z"}
{"type":"frame_start","frameId":0,"timestamp":0,"wallTime":"2024-01-15T10:30:00Z","location":{"file":"test.py","line":1,"column":1},"callDepth":0}
{"type":"frame_end","frameId":0,"timestamp":1000000,"wallTime":"2024-01-15T10:30:00.001Z","durationNs":1000000,"completed":true}
```

### Complete Trace

See `tests/fixtures/traces/` for complete examples.
