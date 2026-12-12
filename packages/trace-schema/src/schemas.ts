/**
 * AlgoVerse Trace Protocol v1.0 - JSON Schemas
 * Generated from TypeScript types for runtime validation
 */

import type {
  TraceMetadata,
  TraceEvent,
  TraceDocument,
  TraceInput,
  TraceConfig,
  TraceEnvironment,
  VariableValue,
  SourceLocation,
  CallFrame,
  CallStackSnapshot,
  TraceFrame,
  VisualizationHints,
  FrameMetrics,
  ObjectStructure,
  Language,
  AlgorithmCategory,
  ExecutionStatus,
} from './types';

// JSON Schema definitions for AJV validation
export const schemas = {
  // Trace Metadata
  TraceMetadata: {
    $id: 'https://algoverse.dev/schemas/trace-metadata.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'TraceMetadata',
    type: 'object',
    required: ['version', 'traceId', 'name', 'algorithm', 'language', 'languageVersion', 'sourceCode', 'input', 'config', 'environment', 'createdAt'],
    properties: {
      version: { const: '1.0.0' },
      traceId: { type: 'string', format: 'uuid' },
      name: { type: 'string', minLength: 1, maxLength: 256 },
      algorithm: {
        type: 'object',
        required: ['name', 'category', 'timeComplexity', 'spaceComplexity'],
        properties: {
          name: { type: 'string' },
          category: { type: 'string', enum: ['sorting', 'searching', 'graph', 'tree', 'dynamic-programming', 'string', 'math', 'geometry', 'data-structure', 'other'] },
          timeComplexity: { type: 'string' },
          spaceComplexity: { type: 'string' },
          variant: { type: 'string' },
        },
      },
      language: { type: 'string', enum: ['python', 'javascript', 'typescript', 'cpp', 'java', 'dart', 'go', 'rust', 'c', 'csharp'] },
      languageVersion: { type: 'string' },
      sourceCode: { type: 'string' },
      input: { $ref: 'TraceInput' },
      config: { $ref: 'TraceConfig' },
      environment: { $ref: 'TraceEnvironment' },
      createdAt: { type: 'string', format: 'date-time' },
      completedAt: { type: 'string', format: 'date-time' },
      totalDurationNs: { type: 'number', minimum: 0 },
      frameCount: { type: 'integer', minimum: 0 },
      maxCallDepth: { type: 'integer', minimum: 0 },
      peakMemoryBytes: { type: 'integer', minimum: 0 },
      tags: { type: 'array', items: { type: 'string' } },
    },
  },

  TraceInput: {
    $id: 'https://algoverse.dev/schemas/trace-input.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'TraceInput',
    type: 'object',
    required: ['size', 'data'],
    properties: {
      size: { type: 'integer', minimum: 0 },
      data: {},
      description: { type: 'string' },
      seed: { type: ['number', 'string'] },
    },
  },

  TraceConfig: {
    $id: 'https://algoverse.dev/schemas/trace-config.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'TraceConfig',
    type: 'object',
    properties: {
      maxSteps: { type: 'integer', minimum: 1 },
      maxTimeMs: { type: 'integer', minimum: 1 },
      maxMemoryBytes: { type: 'integer', minimum: 1 },
      captureMemory: { type: 'boolean' },
      captureVariables: { type: 'boolean' },
      captureCallStack: { type: 'boolean' },
      samplingRate: { type: 'number', minimum: 0, maximum: 1 },
      languageConfig: { type: 'object' },
    },
  },

  TraceEnvironment: {
    $id: 'https://algoverse.dev/schemas/trace-environment.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'TraceEnvironment',
    type: 'object',
    required: ['os', 'osVersion', 'arch', 'runtime', 'runtimeVersion', 'cpuCores', 'totalMemoryBytes', 'workerVersion'],
    properties: {
      os: { type: 'string' },
      osVersion: { type: 'string' },
      arch: { type: 'string' },
      runtime: { type: 'string' },
      runtimeVersion: { type: 'string' },
      cpuCores: { type: 'integer', minimum: 1 },
      totalMemoryBytes: { type: 'integer', minimum: 0 },
      workerVersion: { type: 'string' },
      custom: { type: 'object', additionalProperties: { type: 'string' } },
    },
  },

  // Base Event
  BaseTraceEvent: {
    $id: 'https://algoverse.dev/schemas/base-trace-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'BaseTraceEvent',
    type: 'object',
    required: ['type', 'frameId', 'timestamp', 'wallTime'],
    properties: {
      type: { type: 'string' },
      frameId: { type: 'integer', minimum: 0 },
      timestamp: { type: 'number', minimum: 0 },
      wallTime: { type: 'string', format: 'date-time' },
    },
  },

  SourceLocation: {
    $id: 'https://algoverse.dev/schemas/source-location.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'SourceLocation',
    type: 'object',
    required: ['file', 'line', 'column'],
    properties: {
      file: { type: 'string' },
      line: { type: 'integer', minimum: 1 },
      column: { type: 'integer', minimum: 1 },
      function: { type: 'string' },
      snippet: { type: 'string' },
    },
  },

  VariableValue: {
    $id: 'https://algoverse.dev/schemas/variable-value.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'VariableValue',
    type: 'object',
    required: ['type'],
    properties: {
      type: { type: 'string', enum: ['undefined', 'null', 'boolean', 'number', 'bigint', 'string', 'symbol', 'function', 'array', 'object', 'map', 'set', 'weakmap', 'weakset', 'date', 'regexp', 'error', 'promise', 'generator', 'iterator', 'typedarray', 'arraybuffer', 'dataview', 'class', 'module', 'custom'] },
      value: {},
      refId: { type: 'string' },
      length: { type: 'integer', minimum: 0 },
      typeName: { type: 'string' },
      display: { type: 'string' },
      address: { type: 'string' },
      size: { type: 'integer', minimum: 0 },
    },
  },

  // Frame Events
  FrameStartEvent: {
    $id: 'https://algoverse.dev/schemas/frame-start-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'FrameStartEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['location', 'callDepth'],
        properties: {
          type: { const: 'frame_start' },
          location: { $ref: 'SourceLocation' },
          callDepth: { type: 'integer', minimum: 0 },
        },
      },
    ],
  },

  FrameEndEvent: {
    $id: 'https://algoverse.dev/schemas/frame-end-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'FrameEndEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['durationNs', 'completed'],
        properties: {
          type: { const: 'frame_end' },
          durationNs: { type: 'number', minimum: 0 },
          completed: { type: 'boolean' },
        },
      },
    ],
  },

  StepEvent: {
    $id: 'https://algoverse.dev/schemas/step-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'StepEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['location'],
        properties: {
          type: { const: 'step' },
          location: { $ref: 'SourceLocation' },
          description: { type: 'string' },
        },
      },
    ],
  },

  // Control Flow Events
  JumpEvent: {
    $id: 'https://algoverse.dev/schemas/jump-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'JumpEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['target', 'taken'],
        properties: {
          type: { const: 'jump' },
          target: { $ref: 'SourceLocation' },
          condition: { type: 'string' },
          taken: { type: 'boolean' },
        },
      },
    ],
  },

  FunctionCallEvent: {
    $id: 'https://algoverse.dev/schemas/function-call-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'FunctionCallEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['function', 'callFrameId', 'args', 'callSite'],
        properties: {
          type: { const: 'function_call' },
          function: { type: 'string' },
          callFrameId: { type: 'integer', minimum: 0 },
          args: { type: 'array', items: { $ref: 'VariableValue' } },
          callSite: { $ref: 'SourceLocation' },
          definition: { $ref: 'SourceLocation' },
        },
      },
    ],
  },

  FunctionReturnEvent: {
    $id: 'https://algoverse.dev/schemas/function-return-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'FunctionReturnEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['callFrameId', 'location'],
        properties: {
          type: { const: 'function_return' },
          callFrameId: { type: 'integer', minimum: 0 },
          returnValue: { $ref: 'VariableValue' },
          location: { $ref: 'SourceLocation' },
        },
      },
    ],
  },

  FunctionThrowEvent: {
    $id: 'https://algoverse.dev/schemas/function-throw-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'FunctionThrowEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['callFrameId', 'exception', 'location'],
        properties: {
          type: { const: 'function_throw' },
          callFrameId: { type: 'integer', minimum: 0 },
          exception: { $ref: 'VariableValue' },
          location: { $ref: 'SourceLocation' },
        },
      },
    ],
  },

  // Variable Events
  VariableDeclareEvent: {
    $id: 'https://algoverse.dev/schemas/variable-declare-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'VariableDeclareEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['variableId', 'name', 'type', 'scopeLevel', 'location'],
        properties: {
          type: { const: 'variable_declare' },
          variableId: { type: 'string' },
          name: { type: 'string' },
          type: { type: 'string' },
          value: { $ref: 'VariableValue' },
          scopeLevel: { type: 'integer', minimum: 0 },
          location: { $ref: 'SourceLocation' },
          isConst: { type: 'boolean' },
        },
      },
    ],
  },

  VariableAssignEvent: {
    $id: 'https://algoverse.dev/schemas/variable-assign-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'VariableAssignEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['variableId', 'name', 'value', 'location'],
        properties: {
          type: { const: 'variable_assign' },
          variableId: { type: 'string' },
          name: { type: 'string' },
          previousValue: { $ref: 'VariableValue' },
          value: { $ref: 'VariableValue' },
          location: { $ref: 'SourceLocation' },
        },
      },
    ],
  },

  VariableReadEvent: {
    $id: 'https://algoverse.dev/schemas/variable-read-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'VariableReadEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['variableId', 'name', 'value', 'location'],
        properties: {
          type: { const: 'variable_read' },
          variableId: { type: 'string' },
          name: { type: 'string' },
          value: { $ref: 'VariableValue' },
          location: { $ref: 'SourceLocation' },
        },
      },
    ],
  },

  // Memory Events
  MemoryAllocEvent: {
    $id: 'https://algoverse.dev/schemas/memory-alloc-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'MemoryAllocEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['address', 'size', 'allocType'],
        properties: {
          type: { const: 'memory_alloc' },
          address: { type: 'string' },
          size: { type: 'integer', minimum: 0 },
          allocType: { type: 'string', enum: ['stack', 'heap', 'global'] },
          variableId: { type: 'string' },
        },
      },
    ],
  },

  MemoryFreeEvent: {
    $id: 'https://algoverse.dev/schemas/memory-free-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'MemoryFreeEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['address', 'size'],
        properties: {
          type: { const: 'memory_free' },
          address: { type: 'string' },
          size: { type: 'integer', minimum: 0 },
        },
      },
    ],
  },

  // Data Structure Events
  ArrayAccessEvent: {
    $id: 'https://algoverse.dev/schemas/array-access-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'ArrayAccessEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['arrayId', 'index', 'value', 'operation'],
        properties: {
          type: { const: 'array_access' },
          arrayId: { type: 'string' },
          index: { type: 'integer' },
          value: { $ref: 'VariableValue' },
          operation: { type: 'string', enum: ['read', 'write'] },
        },
      },
    ],
  },

  ArrayModifyEvent: {
    $id: 'https://algoverse.dev/schemas/array-modify-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'ArrayModifyEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['arrayId', 'index', 'previousValue', 'newValue', 'operation'],
        properties: {
          type: { const: 'array_modify' },
          arrayId: { type: 'string' },
          index: { type: 'integer' },
          previousValue: { $ref: 'VariableValue' },
          newValue: { $ref: 'VariableValue' },
          operation: { type: 'string', enum: ['set', 'push', 'pop', 'shift', 'unshift', 'splice', 'sort', 'reverse'] },
        },
      },
    ],
  },

  // Visualization Events
  HighlightNodeEvent: {
    $id: 'https://algoverse.dev/schemas/highlight-node-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'HighlightNodeEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['nodeId', 'highlightType'],
        properties: {
          type: { const: 'highlight_node' },
          nodeId: { type: 'string' },
          highlightType: { type: 'string', enum: ['current', 'visited', 'path', 'candidate', 'processed', 'custom'] },
          color: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' },
          duration: { type: 'integer', minimum: 1 },
        },
      },
    ],
  },

  HighlightEdgeEvent: {
    $id: 'https://algoverse.dev/schemas/highlight-edge-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'HighlightEdgeEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['sourceId', 'targetId', 'highlightType'],
        properties: {
          type: { const: 'highlight_edge' },
          sourceId: { type: 'string' },
          targetId: { type: 'string' },
          highlightType: { type: 'string', enum: ['traversed', 'relaxed', 'path', 'candidate', 'custom'] },
          color: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' },
          duration: { type: 'integer', minimum: 1 },
        },
      },
    ],
  },

  HighlightVariableEvent: {
    $id: 'https://algoverse.dev/schemas/highlight-variable-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'HighlightVariableEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['variableId', 'highlightType'],
        properties: {
          type: { const: 'highlight_variable' },
          variableId: { type: 'string' },
          highlightType: { type: 'string', enum: ['read', 'write', 'compare', 'swap', 'custom'] },
          duration: { type: 'integer', minimum: 1 },
        },
      },
    ],
  },

  HighlightLineEvent: {
    $id: 'https://algoverse.dev/schemas/highlight-line-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'HighlightLineEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['location', 'highlightType'],
        properties: {
          type: { const: 'highlight_line' },
          location: { $ref: 'SourceLocation' },
          highlightType: { type: 'string', enum: ['current', 'next', 'branch', 'loop', 'custom'] },
          duration: { type: 'integer', minimum: 1 },
        },
      },
    ],
  },

  AnnotationEvent: {
    $id: 'https://algoverse.dev/schemas/annotation-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'AnnotationEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['text', 'annotationType'],
        properties: {
          type: { const: 'annotation' },
          text: { type: 'string' },
          annotationType: { type: 'string', enum: ['info', 'hint', 'warning', 'explanation', 'complexity', 'invariant'] },
          variableIds: { type: 'array', items: { type: 'string' } },
          nodeIds: { type: 'array', items: { type: 'string' } },
          duration: { type: 'integer', minimum: 1 },
        },
      },
    ],
  },

  MilestoneEvent: {
    $id: 'https://algoverse.dev/schemas/milestone-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'MilestoneEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['name'],
        properties: {
          type: { const: 'milestone' },
          name: { type: 'string' },
          description: { type: 'string' },
          progress: { type: 'number', minimum: 0, maximum: 100 },
          metadata: { type: 'object' },
        },
      },
    ],
  },

  // Algorithm Events
  CompareEvent: {
    $id: 'https://algoverse.dev/schemas/compare-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'CompareEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['left', 'right', 'operator', 'result', 'location'],
        properties: {
          type: { const: 'compare' },
          left: { $ref: 'VariableValue' },
          right: { $ref: 'VariableValue' },
          operator: { type: 'string', enum: ['<', '<=', '>', '>=', '==', '!=', '===', '!==', 'is', 'in'] },
          result: { type: 'boolean' },
          location: { $ref: 'SourceLocation' },
        },
      },
    ],
  },

  SwapEvent: {
    $id: 'https://algoverse.dev/schemas/swap-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'SwapEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['first', 'second', 'location'],
        properties: {
          type: { const: 'swap' },
          first: {
            type: 'object',
            required: ['variableId', 'value'],
            properties: {
              variableId: { type: 'string' },
              index: { type: 'integer' },
              value: { $ref: 'VariableValue' },
            },
          },
          second: {
            type: 'object',
            required: ['variableId', 'value'],
            properties: {
              variableId: { type: 'string' },
              index: { type: 'integer' },
              value: { $ref: 'VariableValue' },
            },
          },
          location: { $ref: 'SourceLocation' },
        },
      },
    ],
  },

  PartitionEvent: {
    $id: 'https://algoverse.dev/schemas/partition-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'PartitionEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['arrayId', 'pivotIndex', 'pivotValue', 'left', 'right', 'partitionIndex', 'location'],
        properties: {
          type: { const: 'partition' },
          arrayId: { type: 'string' },
          pivotIndex: { type: 'integer' },
          pivotValue: { $ref: 'VariableValue' },
          left: { type: 'integer' },
          right: { type: 'integer' },
          partitionIndex: { type: 'integer' },
          location: { $ref: 'SourceLocation' },
        },
      },
    ],
  },

  MergeEvent: {
    $id: 'https://algoverse.dev/schemas/merge-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'MergeEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['arrayId', 'left', 'right', 'merged', 'location'],
        properties: {
          type: { const: 'merge' },
          arrayId: { type: 'string' },
          left: {
            type: 'object',
            required: ['start', 'end'],
            properties: { start: { type: 'integer' }, end: { type: 'integer' } },
          },
          right: {
            type: 'object',
            required: ['start', 'end'],
            properties: { start: { type: 'integer' }, end: { type: 'integer' } },
          },
          merged: {
            type: 'object',
            required: ['start', 'end'],
            properties: { start: { type: 'integer' }, end: { type: 'integer' } },
          },
          location: { $ref: 'SourceLocation' },
        },
      },
    ],
  },

  // Diagnostic Events
  ErrorEvent: {
    $id: 'https://algoverse.dev/schemas/error-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'ErrorEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['message', 'severity'],
        properties: {
          type: { const: 'error' },
          message: { type: 'string' },
          code: { type: 'string' },
          stack: { type: 'string' },
          severity: { type: 'string', enum: ['error', 'fatal'] },
          location: { $ref: 'SourceLocation' },
        },
      },
    ],
  },

  LogEvent: {
    $id: 'https://algoverse.dev/schemas/log-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'LogEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['level', 'message'],
        properties: {
          type: { const: 'log' },
          level: { type: 'string', enum: ['debug', 'info', 'warn', 'error'] },
          message: { type: 'string' },
          data: { type: 'object' },
        },
      },
    ],
  },

  CheckpointEvent: {
    $id: 'https://algoverse.dev/schemas/checkpoint-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'CheckpointEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['checkpointId'],
        properties: {
          type: { const: 'checkpoint' },
          checkpointId: { type: 'string' },
          description: { type: 'string' },
        },
      },
    ],
  },

  CustomEvent: {
    $id: 'https://algoverse.dev/schemas/custom-event.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'CustomEvent',
    allOf: [
      { $ref: 'BaseTraceEvent' },
      {
        type: 'object',
        required: ['eventName', 'payload'],
        properties: {
          type: { const: 'custom' },
          eventName: { type: 'string' },
          payload: { type: 'object' },
        },
      },
    ],
  },

  // Aggregated Types
  CallFrame: {
    $id: 'https://algoverse.dev/schemas/call-frame.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'CallFrame',
    type: 'object',
    required: ['id', 'function', 'location', 'locals', 'args'],
    properties: {
      id: { type: 'integer', minimum: 0 },
      function: { type: 'string' },
      location: { $ref: 'SourceLocation' },
      locals: { type: 'object', additionalProperties: { $ref: 'VariableValue' } },
      args: { type: 'array', items: { $ref: 'VariableValue' } },
      thisArg: { $ref: 'VariableValue' },
      returnAddress: { $ref: 'SourceLocation' },
    },
  },

  CallStackSnapshot: {
    $id: 'https://algoverse.dev/schemas/call-stack-snapshot.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'CallStackSnapshot',
    type: 'object',
    required: ['frameId', 'frames', 'currentFrameIndex'],
    properties: {
      frameId: { type: 'integer', minimum: 0 },
      frames: { type: 'array', items: { $ref: 'CallFrame' } },
      currentFrameIndex: { type: 'integer', minimum: 0 },
    },
  },

  VisualizationHints: {
    $id: 'https://algoverse.dev/schemas/visualization-hints.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'VisualizationHints',
    type: 'object',
    properties: {
      nodes: {
        type: 'array',
        items: {
          type: 'object',
          required: ['id', 'type'],
          properties: {
            id: { type: 'string' },
            type: { type: 'string', enum: ['current', 'visited', 'path', 'candidate', 'processed', 'custom'] },
            color: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' },
            label: { type: 'string' },
          },
        },
      },
      edges: {
        type: 'array',
        items: {
          type: 'object',
          required: ['source', 'target', 'type'],
          properties: {
            source: { type: 'string' },
            target: { type: 'string' },
            type: { type: 'string', enum: ['traversed', 'relaxed', 'path', 'candidate', 'custom'] },
            color: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' },
            weight: { type: 'number' },
          },
        },
      },
      variables: {
        type: 'array',
        items: {
          type: 'object',
          required: ['variableId', 'name', 'type', 'value'],
          properties: {
            variableId: { type: 'string' },
            name: { type: 'string' },
            type: { type: 'string', enum: ['read', 'write', 'compare', 'swap', 'custom'] },
            value: { $ref: 'VariableValue' },
          },
        },
      },
      lines: {
        type: 'array',
        items: {
          type: 'object',
          required: ['location', 'type'],
          properties: {
            location: { $ref: 'SourceLocation' },
            type: { type: 'string', enum: ['current', 'next', 'branch', 'loop', 'custom'] },
          },
        },
      },
      annotations: {
        type: 'array',
        items: {
          type: 'object',
          required: ['id', 'text', 'type'],
          properties: {
            id: { type: 'string' },
            text: { type: 'string' },
            type: { type: 'string', enum: ['info', 'hint', 'warning', 'explanation', 'complexity', 'invariant'] },
            position: {
              type: 'object',
              required: ['x', 'y'],
              properties: { x: { type: 'number' }, y: { type: 'number' } },
            },
            targetIds: { type: 'array', items: { type: 'string' } },
          },
        },
      },
    },
  },

  FrameMetrics: {
    $id: 'https://algoverse.dev/schemas/frame-metrics.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'FrameMetrics',
    type: 'object',
    required: ['durationNs', 'memoryBytes', 'cpuTimeNs'],
    properties: {
      durationNs: { type: 'number', minimum: 0 },
      memoryBytes: { type: 'integer', minimum: 0 },
      cpuTimeNs: { type: 'number', minimum: 0 },
      custom: { type: 'object', additionalProperties: { type: 'number' } },
    },
  },

  TraceFrame: {
    $id: 'https://algoverse.dev/schemas/trace-frame.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'TraceFrame',
    type: 'object',
    required: ['frameId', 'timestamp', 'relativeTime', 'location', 'callStack', 'variables', 'events', 'highlights', 'metrics'],
    properties: {
      frameId: { type: 'integer', minimum: 0 },
      timestamp: { type: 'string', format: 'date-time' },
      relativeTime: { type: 'number', minimum: 0 },
      location: { $ref: 'SourceLocation' },
      callStack: { type: 'array', items: { $ref: 'CallFrame' } },
      variables: { type: 'object', additionalProperties: { $ref: 'VariableValue' } },
      events: { type: 'array', items: { $ref: 'TraceEvent' } },
      highlights: { $ref: 'VisualizationHints' },
      metrics: { $ref: 'FrameMetrics' },
    },
  },

  TraceDocument: {
    $id: 'https://algoverse.dev/schemas/trace-document.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'TraceDocument',
    type: 'object',
    required: ['metadata', 'events'],
    properties: {
      metadata: { $ref: 'TraceMetadata' },
      events: { type: 'array', items: { $ref: 'TraceEvent' } },
      frames: { type: 'array', items: { $ref: 'TraceFrame' } },
      callStacks: { type: 'array', items: { $ref: 'CallStackSnapshot' } },
      objects: { type: 'object', additionalProperties: { $ref: 'ObjectStructure' } },
    },
  },

  TraceFile: {
    $id: 'https://algoverse.dev/schemas/trace-file.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'TraceFile',
    type: 'object',
    required: ['formatVersion', 'trace'],
    properties: {
      formatVersion: { const: '1.0.0' },
      trace: { $ref: 'TraceDocument' },
      compression: { type: 'string', enum: ['none', 'gzip', 'zstd'] },
      checksum: { type: 'string' },
    },
  },

  ObjectStructure: {
    $id: 'https://algoverse.dev/schemas/object-structure.json',
    $schema: 'http://json-schema.org/draft-07/schema#',
    title: 'ObjectStructure',
    type: 'object',
    required: ['refId', 'typeName', 'properties', 'extensible'],
    properties: {
      refId: { type: 'string' },
      typeName: { type: 'string' },
      properties: {
        type: 'array',
        items: {
          type: 'object',
          required: ['key', 'value', 'writable', 'enumerable', 'configurable', 'isAccessor'],
          properties: {
            key: {},
            value: { $ref: 'VariableValue' },
            writable: { type: 'boolean' },
            enumerable: { type: 'boolean' },
            configurable: { type: 'boolean' },
            isAccessor: { type: 'boolean' },
            get: { $ref: 'VariableValue' },
            set: { $ref: 'VariableValue' },
          },
        },
      },
      prototype: { type: 'string' },
      extensible: { type: 'boolean' },
    },
  },
} as const;

// Event type to schema mapping
export const eventSchemaMap: Record<string, keyof typeof schemas> = {
  frame_start: 'FrameStartEvent',
  frame_end: 'FrameEndEvent',
  step: 'StepEvent',
  jump: 'JumpEvent',
  function_call: 'FunctionCallEvent',
  function_return: 'FunctionReturnEvent',
  function_throw: 'FunctionThrowEvent',
  variable_declare: 'VariableDeclareEvent',
  variable_assign: 'VariableAssignEvent',
  variable_read: 'VariableReadEvent',
  memory_alloc: 'MemoryAllocEvent',
  memory_free: 'MemoryFreeEvent',
  array_access: 'ArrayAccessEvent',
  array_modify: 'ArrayModifyEvent',
  highlight_node: 'HighlightNodeEvent',
  highlight_edge: 'HighlightEdgeEvent',
  highlight_variable: 'HighlightVariableEvent',
  highlight_line: 'HighlightLineEvent',
  annotation: 'AnnotationEvent',
  milestone: 'MilestoneEvent',
  compare: 'CompareEvent',
  swap: 'SwapEvent',
  partition: 'PartitionEvent',
  merge: 'MergeEvent',
  error: 'ErrorEvent',
  log: 'LogEvent',
  checkpoint: 'CheckpointEvent',
  custom: 'CustomEvent',
};

export type SchemaName = keyof typeof schemas;
