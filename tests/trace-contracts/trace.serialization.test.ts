import { describe, it, expect, beforeEach } from 'vitest';
import { TraceSerializer, ATPEventSerializer, SerializationConfig, VariableType } from '@algoverse/trace-schema';

describe('Trace Serialization', () => {
  let serializer: TraceSerializer;
  let eventSerializer: ATPEventSerializer;

  beforeEach(() => {
    serializer = new TraceSerializer({
      maxDepth: 10,
      maxItems: 1000,
      maxStringLength: 10000,
      maxObjectProperties: 100,
      circularRefHandling: 'ref',
    });
    eventSerializer = new ATPEventSerializer(serializer);
  });

  describe('Python object to ATP event conversion', () => {
    it('should serialize null', () => {
      const result = serializer.serialize(null);
      expect(result.type).toBe(VariableType.NULL);
      expect(result.value).toBeNull();
      expect(result.display).toBe('null');
    });

    it('should serialize boolean', () => {
      const result = serializer.serialize(true);
      expect(result.type).toBe(VariableType.BOOLEAN);
      expect(result.value).toBe(true);
      expect(result.display).toBe('true');
    });

    it('should serialize number', () => {
      const result = serializer.serialize(42);
      expect(result.type).toBe(VariableType.NUMBER);
      expect(result.value).toBe(42);
      expect(result.display).toBe('42');
    });

    it('should serialize bigint for large integers', () => {
      const result = serializer.serialize(2 ** 60);
      expect(result.type).toBe(VariableType.BIGINT);
      expect(result.value).toBe(String(2 ** 60));
    });

    it('should serialize string', () => {
      const result = serializer.serialize('hello');
      expect(result.type).toBe(VariableType.STRING);
      expect(result.value).toBe('hello');
      expect(result.display).toBe('hello');
      expect(result.length).toBe(5);
    });

    it('should truncate long strings', () => {
      const longString = 'a'.repeat(15000);
      const result = serializer.serialize(longString);
      expect(result.length).toBe(15000);
      expect(result.display!.length).toBeLessThanOrEqual(10000 + 3);
    });

    it('should serialize bytes', () => {
      const result = serializer.serialize(new Uint8Array([1, 2, 3]));
      expect(result.type).toBe(VariableType.ARRAYBUFFER);
      expect(result.length).toBe(3);
    });

    it('should serialize complex numbers', () => {
      const result = serializer.serialize(3 + 4j);
      expect(result.type).toBe(VariableType.CUSTOM);
      expect(result.typeName).toBe('complex');
      expect(result.value).toEqual({ real: 3, imag: 4 });
    });
  });

  describe('Variable value serialization', () => {
    it('should serialize arrays', () => {
      const result = serializer.serialize([1, 2, 3]);
      expect(result.type).toBe(VariableType.ARRAY);
      expect(result.length).toBe(3);
      expect(result.value).toHaveLength(3);
      expect(result.value![0].value).toBe(1);
    });

    it('should truncate large arrays', () => {
      const largeArray = Array.from({ length: 2000 }, (_, i) => i);
      const result = serializer.serialize(largeArray);
      expect(result.length).toBe(2000);
      expect(result.value!.length).toBeLessThanOrEqual(1000);
    });

    it('should serialize tuples as arrays', () => {
      const result = serializer.serialize((1, 2, 3));
      expect(result.type).toBe(VariableType.ARRAY);
    });

    it('should serialize dictionaries as maps', () => {
      const result = serializer.serialize({ a: 1, b: 2 });
      expect(result.type).toBe(VariableType.MAP);
      expect(result.length).toBe(2);
      expect(result.value).toHaveLength(2);
    });

    it('should serialize sets', () => {
      const result = serializer.serialize(new Set([1, 2, 3]));
      expect(result.type).toBe(VariableType.SET);
      expect(result.length).toBe(3);
    });

    it('should serialize custom objects', () => {
      class MyClass {
        x = 10;
        y = 'hello';
      }
      const obj = new MyClass();
      const result = serializer.serialize(obj);
      expect(result.type).toBe(VariableType.OBJECT);
      expect(result.typeName).toContain('MyClass');
      expect(result.refId).toBeDefined();
    });
  });

  describe('Heap object representation', () => {
    it('should track object references', () => {
      const obj = { a: 1 };
      const result1 = serializer.serialize(obj);
      const result2 = serializer.serialize(obj);
      expect(result1.refId).toBe(result2.refId);
    });

    it('should handle circular references', () => {
      const obj: any = { a: 1 };
      obj.self = obj;
      const result = serializer.serialize(obj);
      expect(result.refId).toBeDefined();
      expect(result.display).toContain('circular ref');
    });

    it('should serialize object properties', () => {
      const obj = { x: 1, y: { z: 2 } };
      const result = serializer.serialize(obj);
      expect(result.value).toBeDefined();
      expect(result.value!.length).toBeGreaterThan(0);
    });

    it('should include prototype chain', () => {
      class Base { baseProp = 1; }
      class Derived extends Base { derivedProp = 2; }
      const obj = new Derived();
      const result = serializer.serialize(obj);
      expect(result.prototype).toBeDefined();
    });
  });

  describe('Call frame serialization', () => {
    it('should serialize call frame with locals', () => {
      const frame = serializer.serializeCallFrame(
        1,
        'test_func',
        'test.py',
        10,
        { x: 1, y: 'hello' },
        { global_var: 42 },
        [1, 2, 3]
      );
      expect(frame.id).toBe(1);
      expect(frame.function).toBe('test_func');
      expect(frame.location.file).toBe('test.py');
      expect(frame.location.line).toBe(10);
      expect(frame.locals).toBeDefined();
      expect(frame.args).toHaveLength(3);
    });

    it('should serialize nested call frames', () => {
      const outerFrame = serializer.serializeCallFrame(
        1,
        'outer',
        'test.py',
        1,
        { inner: null },
        {},
        []
      );
      const innerFrame = serializer.serializeCallFrame(
        2,
        'inner',
        'test.py',
        5,
        { local: 'value' },
        {},
        ['arg1']
      );
      expect(outerFrame.id).toBe(1);
      expect(innerFrame.id).toBe(2);
    });
  });

  describe('Circular reference handling', () => {
    it('should detect and handle circular references with ref strategy', () => {
      const config = new SerializationConfig({ circularRefHandling: 'ref' });
      const s = new TraceSerializer(config);
      const obj: any = { name: 'test' };
      obj.self = obj;
      const result = s.serialize(obj);
      expect(result.refId).toBeDefined();
      expect(result.display).toContain('circular ref');
    });

    it('should omit circular references with omit strategy', () => {
      const config = new SerializationConfig({ circularRefHandling: 'omit' });
      const s = new TraceSerializer(config);
      const obj: any = { name: 'test' };
      obj.self = obj;
      const result = s.serialize(obj);
      expect(result.type).toBe(VariableType.OBJECT);
    });

    it('should error on circular references with error strategy', () => {
      const config = new SerializationConfig({ circularRefHandling: 'error' });
      const s = new TraceSerializer(config);
      const obj: any = { name: 'test' };
      obj.self = obj;
      expect(() => s.serialize(obj)).toThrow();
    });
  });

  describe('Bounded serialization limits', () => {
    it('should respect maxDepth limit', () => {
      const config = new SerializationConfig({ maxDepth: 2 });
      const s = new TraceSerializer(config);
      const deep = { a: { b: { c: { d: 1 } } } };
      const result = s.serialize(deep);
      expect(result.typeName).toBe('truncated');
      expect(result.value).toEqual({ reason: 'max_depth_exceeded' });
    });

    it('should respect maxItems limit', () => {
      const config = new SerializationConfig({ maxItems: 5 });
      const s = new TraceSerializer(config);
      const large = Array.from({ length: 100 }, (_, i) => i);
      const result = s.serialize(large);
      expect(result.typeName).toBe('truncated');
    });

    it('should respect maxStringLength limit', () => {
      const config = new SerializationConfig({ maxStringLength: 10 });
      const s = new TraceSerializer(config);
      const result = s.serialize('a'.repeat(100));
      expect(result.display!.length).toBeLessThanOrEqual(13);
    });

    it('should respect maxObjectProperties limit', () => {
      const config = new SerializationConfig({ maxObjectProperties: 2 });
      const s = new TraceSerializer(config);
      const obj = { a: 1, b: 2, c: 3, d: 4 };
      const result = s.serialize(obj);
      expect(result.value!.length).toBeLessThanOrEqual(2);
    });
  });

  describe('ATPEventSerializer', () => {
    it('should create frame_start event', () => {
      const event = eventSerializer.createFrameStartEvent(1, { file: 'test.py', line: 1, column: 1 }, 0);
      expect(event.type).toBe('frame_start');
      expect(event.frameId).toBe(1);
      expect(event.callDepth).toBe(0);
    });

    it('should create frame_end event', () => {
      const event = eventSerializer.createFrameEndEvent(1, 1000000, true);
      expect(event.type).toBe('frame_end');
      expect(event.durationNs).toBe(1000000);
      expect(event.completed).toBe(true);
    });

    it('should create step event', () => {
      const event = eventSerializer.createStepEvent(1, { file: 'test.py', line: 2, column: 1 }, 'Loop iteration');
      expect(event.type).toBe('step');
      expect(event.description).toBe('Loop iteration');
    });

    it('should create jump event', () => {
      const event = eventSerializer.createJumpEvent(1, { file: 'test.py', line: 5, column: 1 }, 'i < 10', true);
      expect(event.type).toBe('jump');
      expect(event.condition).toBe('i < 10');
      expect(event.taken).toBe(true);
    });

    it('should create function_call event', () => {
      const event = eventSerializer.createFunctionCallEvent(1, 'foo', 1, [1, 2], { file: 'test.py', line: 1, column: 1 });
      expect(event.type).toBe('function_call');
      expect(event.function).toBe('foo');
      expect(event.callFrameId).toBe(1);
      expect(event.args).toHaveLength(2);
    });

    it('should create function_return event', () => {
      const event = eventSerializer.createFunctionReturnEvent(1, 1, 42, { file: 'test.py', line: 3, column: 1 });
      expect(event.type).toBe('function_return');
      expect(event.callFrameId).toBe(1);
      expect(event.returnValue?.value).toBe(42);
    });

    it('should create variable_declare event', () => {
      const event = eventSerializer.createVariableDeclareEvent(1, 'var_1', 'x', 'number', 42, 0, { file: 'test.py', line: 1, column: 1 });
      expect(event.type).toBe('variable_declare');
      expect(event.variableId).toBe('var_1');
      expect(event.name).toBe('x');
      expect(event.value?.value).toBe(42);
    });

    it('should create variable_assign event', () => {
      const event = eventSerializer.createVariableAssignEvent(1, 'var_1', 'x', 1, 2, { file: 'test.py', line: 2, column: 1 });
      expect(event.type).toBe('variable_assign');
      expect(event.previousValue?.value).toBe(1);
      expect(event.value?.value).toBe(2);
    });

    it('should create variable_read event', () => {
      const event = eventSerializer.createVariableReadEvent(1, 'var_1', 'x', 42, { file: 'test.py', line: 3, column: 1 });
      expect(event.type).toBe('variable_read');
      expect(event.value?.value).toBe(42);
    });

    it('should create array_access event', () => {
      const event = eventSerializer.createArrayAccessEvent(1, 'arr_1', 0, 42, 'read');
      expect(event.type).toBe('array_access');
      expect(event.arrayId).toBe('arr_1');
      expect(event.index).toBe(0);
      expect(event.operation).toBe('read');
    });

    it('should create array_modify event', () => {
      const event = eventSerializer.createArrayModifyEvent(1, 'arr_1', 0, 1, 2, 'set');
      expect(event.type).toBe('array_modify');
      expect(event.operation).toBe('set');
    });

    it('should create highlight_node event', () => {
      const event = eventSerializer.createHighlightNodeEvent(1, 'node_1', 'current', '#ff0000', 2);
      expect(event.type).toBe('highlight_node');
      expect(event.nodeId).toBe('node_1');
      expect(event.highlightType).toBe('current');
    });

    it('should create highlight_edge event', () => {
      const event = eventSerializer.createHighlightEdgeEvent(1, 'node_1', 'node_2', 'traversed');
      expect(event.type).toBe('highlight_edge');
      expect(event.sourceId).toBe('node_1');
      expect(event.targetId).toBe('node_2');
    });

    it('should create compare event', () => {
      const event = eventSerializer.createCompareEvent(1, 3, 5, '<', true, { file: 'test.py', line: 1, column: 1 });
      expect(event.type).toBe('compare');
      expect(event.operator).toBe('<');
      expect(event.result).toBe(true);
    });

    it('should create swap event', () => {
      const event = eventSerializer.createSwapEvent(1, 'var_1', 0, 3, 'var_1', 1, 5, { file: 'test.py', line: 1, column: 1 });
      expect(event.type).toBe('swap');
      expect(event.first.variableId).toBe('var_1');
      expect(event.second.variableId).toBe('var_1');
    });

    it('should create error event', () => {
      const event = eventSerializer.createErrorEvent(1, 'Division by zero', 'fatal', { file: 'test.py', line: 1, column: 1 }, 'ZeroDivisionError', 'Traceback...');
      expect(event.type).toBe('error');
      expect(event.severity).toBe('fatal');
      expect(event.code).toBe('ZeroDivisionError');
    });

    it('should create log event', () => {
      const event = eventSerializer.createLogEvent(1, 'info', 'Starting sort', { arraySize: 100 });
      expect(event.type).toBe('log');
      expect(event.level).toBe('info');
      expect(event.data).toEqual({ arraySize: 100 });
    });

    it('should create annotation event', () => {
      const event = eventSerializer.createAnnotationEvent(1, 'Pivot selected', 'explanation', ['var_1'], ['node_1'], 3);
      expect(event.type).toBe('annotation');
      expect(event.annotationType).toBe('explanation');
      expect(event.variableIds).toEqual(['var_1']);
    });
  });
});
