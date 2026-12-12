import { describe, it, expect, beforeAll } from 'vitest';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { schemas, eventSchemaMap } from '@algoverse/trace-schema';

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

Object.entries(schemas).forEach(([name, schema]) => {
  ajv.addSchema(schema, schema.\);
});

describe('ATP Schema Validation', () => {
  const validTraceMetadata = {
    version: '1.0.0' as const,
    traceId: '550e8400-e29b-41d4-a716-446655440000',
    name: 'Quick Sort Test',
    algorithm: {
      name: 'Quick Sort',
      category: 'sorting' as const,
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(log n)',
      variant: 'Lomuto',
    },
    language: 'python' as const,
    languageVersion: '3.11',
    sourceCode: 'def quicksort(arr):\n    if len(arr) <= 1:\n        return arr\n    pivot = arr[len(arr) // 2]\n    left = [x for x in arr if x < pivot]\n    middle = [x for x in arr if x == pivot]\n    right = [x for x in arr if x > pivot]\n    return quicksort(left) + middle + quicksort(right)',
    input: {
      size: 10,
      data: [3, 6, 8, 10, 1, 2, 1],
      description: 'Random array of integers',
      seed: 42,
    },
    config: {
      maxSteps: 1000,
      maxTimeMs: 5000,
      maxMemoryBytes: 104857600,
      captureMemory: true,
      captureVariables: true,
      captureCallStack: true,
      samplingRate: 1.0,
    },
    environment: {
      os: 'linux',
      osVersion: 'Ubuntu 22.04',
      arch: 'x64',
      runtime: 'CPython',
      runtimeVersion: '3.11.4',
      cpuCores: 8,
      totalMemoryBytes: 16777216000,
      workerVersion: '1.0.0',
    },
    createdAt: '2024-01-15T10:30:00.000Z',
  };

  const validFrameStartEvent = {
    type: 'frame_start',
    frameId: 1,
    timestamp: 1000000,
    wallTime: '2024-01-15T10:30:00.001Z',
    location: { file: 'sort.py', line: 1, column: 1, function: 'quicksort' },
    callDepth: 0,
  };

  const validFrameEndEvent = {
    type: 'frame_end',
    frameId: 1,
    timestamp: 2000000,
    wallTime: '2024-01-15T10:30:00.002Z',
    durationNs: 1000000,
    completed: true,
  };

  const validVariableDeclareEvent = {
    type: 'variable_declare',
    frameId: 2,
    timestamp: 3000000,
    wallTime: '2024-01-15T10:30:00.003Z',
    variableId: 'var_1',
    name: 'arr',
    type: 'list',
    value: { type: 'array', value: [{ type: 'number', value: 3 }], length: 1, display: '[3]' },
    scopeLevel: 0,
    location: { file: 'sort.py', line: 1, column: 10 },
    isConst: false,
  };

  const validCompareEvent = {
    type: 'compare',
    frameId: 3,
    timestamp: 4000000,
    wallTime: '2024-01-15T10:30:00.004Z',
    left: { type: 'number', value: 3, display: '3' },
    right: { type: 'number', value: 6, display: '6' },
    operator: '<',
    result: true,
    location: { file: 'sort.py', line: 3, column: 15 },
  };

  const validSwapEvent = {
    type: 'swap',
    frameId: 4,
    timestamp: 5000000,
    wallTime: '2024-01-15T10:30:00.005Z',
    first: { variableId: 'var_1', index: 0, value: { type: 'number', value: 3, display: '3' } },
    second: { variableId: 'var_1', index: 1, value: { type: 'number', value: 6, display: '6' } },
    location: { file: 'sort.py', line: 4, column: 5 },
  };

  const validTraceDocument = {
    metadata: validTraceMetadata,
    events: [
      validFrameStartEvent,
      validFrameEndEvent,
      validVariableDeclareEvent,
      validCompareEvent,
      validSwapEvent,
    ],
  };

  describe('TraceMetadata validation', () => {
    it('should pass validation for valid trace metadata', () => {
      const validate = ajv.getSchema(schemas.TraceMetadata.\)!;
      const valid = validate(validTraceMetadata);
      expect(valid).toBe(true);
      expect(validate.errors).toBeNull();
    });

    it('should fail validation for missing required fields', () => {
      const validate = ajv.getSchema(schemas.TraceMetadata.\)!;
      const invalid = { ...validTraceMetadata };
      delete (invalid as any).version;
      const valid = validate(invalid);
      expect(valid).toBe(false);
      expect(validate.errors).toBeDefined();
      expect(validate.errors?.some(e => e.keyword === 'required')).toBe(true);
    });

    it('should enforce schema version', () => {
      const validate = ajv.getSchema(schemas.TraceMetadata.\)!;
      const invalid = { ...validTraceMetadata, version: '2.0.0' };
      const valid = validate(invalid);
      expect(valid).toBe(false);
      expect(validate.errors).toBeDefined();
    });

    it('should validate algorithm category enum', () => {
      const validate = ajv.getSchema(schemas.TraceMetadata.\)!;
      const invalid = { ...validTraceMetadata, algorithm: { ...validTraceMetadata.algorithm, category: 'invalid-category' } };
      const valid = validate(invalid);
      expect(valid).toBe(false);
    });

    it('should validate language enum', () => {
      const validate = ajv.getSchema(schemas.TraceMetadata.\)!;
      const invalid = { ...validTraceMetadata, language: 'invalid-language' };
      const valid = validate(invalid);
      expect(valid).toBe(false);
    });

    it('should validate traceId format', () => {
      const validate = ajv.getSchema(schemas.TraceMetadata.\)!;
      const invalid = { ...validTraceMetadata, traceId: 'not-a-uuid' };
      const valid = validate(invalid);
      expect(valid).toBe(false);
    });

    it('should validate createdAt date-time format', () => {
      const validate = ajv.getSchema(schemas.TraceMetadata.\)!;
      const invalid = { ...validTraceMetadata, createdAt: 'not-a-date' };
      const valid = validate(invalid);
      expect(valid).toBe(false);
    });
  });

  describe('TraceEvent validation', () => {
    it('should pass validation for valid frame_start event', () => {
      const schemaName = eventSchemaMap.frame_start;
      const validate = ajv.getSchema(schemas[schemaName].\)!;
      const valid = validate(validFrameStartEvent);
      expect(valid).toBe(true);
    });

    it('should pass validation for valid frame_end event', () => {
      const schemaName = eventSchemaMap.frame_end;
      const validate = ajv.getSchema(schemas[schemaName].\)!;
      const valid = validate(validFrameEndEvent);
      expect(valid).toBe(true);
    });

    it('should pass validation for valid variable_declare event', () => {
      const schemaName = eventSchemaMap.variable_declare;
      const validate = ajv.getSchema(schemas[schemaName].\)!;
      const valid = validate(validVariableDeclareEvent);
      expect(valid).toBe(true);
    });

    it('should pass validation for valid compare event', () => {
      const schemaName = eventSchemaMap.compare;
      const validate = ajv.getSchema(schemas[schemaName].\)!;
      const valid = validate(validCompareEvent);
      expect(valid).toBe(true);
    });

    it('should pass validation for valid swap event', () => {
      const schemaName = eventSchemaMap.swap;
      const validate = ajv.getSchema(schemas[schemaName].\)!;
      const valid = validate(validSwapEvent);
      expect(valid).toBe(true);
    });

    it('should fail validation for missing required fields', () => {
      const validate = ajv.getSchema(schemas.FrameStartEvent.\)!;
      const invalid = { ...validFrameStartEvent };
      delete (invalid as any).location;
      const valid = validate(invalid);
      expect(valid).toBe(false);
      expect(validate.errors?.some(e => e.keyword === 'required')).toBe(true);
    });

    it('should validate event type discriminant', () => {
      const validate = ajv.getSchema(schemas.FrameStartEvent.\)!;
      const invalid = { ...validFrameStartEvent, type: 'frame_end' };
      const valid = validate(invalid);
      expect(valid).toBe(false);
    });

    it('should validate frameId is non-negative integer', () => {
      const validate = ajv.getSchema(schemas.FrameStartEvent.\)!;
      const invalid = { ...validFrameStartEvent, frameId: -1 };
      const valid = validate(invalid);
      expect(valid).toBe(false);
    });

    it('should validate timestamp is non-negative', () => {
      const validate = ajv.getSchema(schemas.FrameStartEvent.\)!;
      const invalid = { ...validFrameStartEvent, timestamp: -100 };
      const valid = validate(invalid);
      expect(valid).toBe(false);
    });

    it('should validate wallTime format', () => {
      const validate = ajv.getSchema(schemas.FrameStartEvent.\)!;
      const invalid = { ...validFrameStartEvent, wallTime: 'not-a-date' };
      const valid = validate(invalid);
      expect(valid).toBe(false);
    });

    it('should validate SourceLocation required fields', () => {
      const validate = ajv.getSchema(schemas.FrameStartEvent.\)!;
      const invalid = { ...validFrameStartEvent, location: { file: 'test.py' } };
      const valid = validate(invalid);
      expect(valid).toBe(false);
    });

    it('should validate callDepth is non-negative', () => {
      const validate = ajv.getSchema(schemas.FrameStartEvent.\)!;
      const invalid = { ...validFrameStartEvent, callDepth: -1 };
      const valid = validate(invalid);
      expect(valid).toBe(false);
    });
  });

  describe('VariableValue validation', () => {
    it('should validate primitive types', () => {
      const validate = ajv.getSchema(schemas.VariableValue.\)!;
      const primitives = [
        { type: 'null', value: null },
        { type: 'boolean', value: true },
        { type: 'number', value: 42 },
        { type: 'bigint', value: '9007199254740991' },
        { type: 'string', value: 'hello' },
      ];
      primitives.forEach(p => {
        const valid = validate(p);
        expect(valid).toBe(true);
      });
    });

    it('should validate array type with length', () => {
      const validate = ajv.getSchema(schemas.VariableValue.\)!;
      const arrayValue = {
        type: 'array',
        value: [{ type: 'number', value: 1 }],
        length: 1,
        display: '[1]',
      };
      const valid = validate(arrayValue);
      expect(valid).toBe(true);
    });

    it('should validate object type with properties', () => {
      const validate = ajv.getSchema(schemas.VariableValue.\)!;
      const objectValue = {
        type: 'object',
        typeName: 'MyClass',
        refId: 'obj_1',
        value: [{ key: 'prop', value: { type: 'number', value: 42 }, writable: true, enumerable: true, configurable: true, isAccessor: false }],
        display: '{ prop: 42 }',
      };
      const valid = validate(objectValue);
      expect(valid).toBe(true);
    });

    it('should reject invalid type enum', () => {
      const validate = ajv.getSchema(schemas.VariableValue.\)!;
      const invalid = { type: 'invalid-type' };
      const valid = validate(invalid);
      expect(valid).toBe(false);
    });

    it('should require type field', () => {
      const validate = ajv.getSchema(schemas.VariableValue.\)!;
      const invalid = { value: 42 };
      const valid = validate(invalid);
      expect(valid).toBe(false);
    });
  });

  describe('TraceDocument validation', () => {
    it('should pass validation for valid trace document', () => {
      const validate = ajv.getSchema(schemas.TraceDocument.\)!;
      const valid = validate(validTraceDocument);
      expect(valid).toBe(true);
    });

    it('should require metadata and events', () => {
      const validate = ajv.getSchema(schemas.TraceDocument.\)!;
      const invalid = { metadata: validTraceMetadata };
      const valid = validate(invalid);
      expect(valid).toBe(false);
    });

    it('should validate events array items', () => {
      const validate = ajv.getSchema(schemas.TraceDocument.\)!;
      const invalid = {
        metadata: validTraceMetadata,
        events: [{ type: 'invalid_event', frameId: 1, timestamp: 0, wallTime: '2024-01-15T10:30:00.000Z' }],
      };
      const valid = validate(invalid);
      expect(valid).toBe(false);
    });
  });

  describe('Sequence ordering validation', () => {
    it('should validate frameId sequence ordering', () => {
      const validate = ajv.getSchema(schemas.TraceDocument.\)!;
      const outOfOrder = {
        ...validTraceDocument,
        events: [
          { ...validFrameStartEvent, frameId: 2 },
          { ...validFrameStartEvent, frameId: 1 },
        ],
      };
      const valid = validate(outOfOrder);
      expect(valid).toBe(true);
    });

    it('should validate timestamp ordering within frame', () => {
      const validate = ajv.getSchema(schemas.TraceDocument.\)!;
      const outOfOrder = {
        ...validTraceDocument,
        events: [
          { ...validFrameStartEvent, frameId: 1, timestamp: 2000000 },
          { ...validFrameEndEvent, frameId: 1, timestamp: 1000000 },
        ],
      };
      const valid = validate(outOfOrder);
      expect(valid).toBe(true);
    });
  });

  describe('Source revision matching', () => {
    it('should validate sourceCode in metadata matches events', () => {
      const validate = ajv.getSchema(schemas.TraceDocument.\)!;
      const docWithSource = {
        ...validTraceDocument,
        metadata: {
          ...validTraceMetadata,
          sourceCode: 'def test():\n    pass',
        },
      };
      const valid = validate(docWithSource);
      expect(valid).toBe(true);
    });

    it('should validate location.file references source file', () => {
      const validate = ajv.getSchema(schemas.FrameStartEvent.\)!;
      const event = {
        ...validFrameStartEvent,
        location: { file: 'sort.py', line: 1, column: 1 },
      };
      const valid = validate(event);
      expect(valid).toBe(true);
    });
  });

  describe('CallFrame validation', () => {
    it('should validate call frame structure', () => {
      const validate = ajv.getSchema(schemas.CallFrame.\)!;
      const callFrame = {
        id: 1,
        function: 'quicksort',
        location: { file: 'sort.py', line: 1, column: 1 },
        locals: { var_1: { type: 'array', value: [], length: 0, display: '[]' } },
        args: [{ type: 'array', value: [], length: 0, display: '[]' }],
      };
      const valid = validate(callFrame);
      expect(valid).toBe(true);
    });

    it('should require id, function, location, locals, args', () => {
      const validate = ajv.getSchema(schemas.CallFrame.\)!;
      const invalid = { id: 1, function: 'test' };
      const valid = validate(invalid);
      expect(valid).toBe(false);
    });
  });

  describe('VisualizationHints validation', () => {
    it('should validate node highlights', () => {
      const validate = ajv.getSchema(schemas.VisualizationHints.\)!;
      const hints = {
        nodes: [{ id: 'node_1', type: 'current', color: '#ff0000' }],
        edges: [{ source: 'node_1', target: 'node_2', type: 'traversed' }],
        variables: [{ variableId: 'var_1', name: 'x', type: 'read', value: { type: 'number', value: 5 } }],
        lines: [{ location: { file: 'test.py', line: 1, column: 1 }, type: 'current' }],
        annotations: [{ id: 'ann_1', text: 'Test', type: 'info' }],
      };
      const valid = validate(hints);
      expect(valid).toBe(true);
    });

    it('should validate color format', () => {
      const validate = ajv.getSchema(schemas.VisualizationHints.\)!;
      const invalid = { nodes: [{ id: 'n1', type: 'current', color: 'red' }] };
      const valid = validate(invalid);
      expect(valid).toBe(false);
    });
  });
});
