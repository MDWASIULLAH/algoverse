import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { ExecutionClient, ExecutionRequest, ExecutionResult, ExecutionStatus } from '@algoverse/api-client';

describe('End-to-End Execution', () => {
  let client: ExecutionClient;
  const baseUrl = process.env.API_BASE_URL || 'http://localhost:8080';

  beforeAll(() => {
    client = new ExecutionClient({ baseUrl });
  });

  afterAll(async () => {
    await client.close();
  });

  describe('Submit Python code ? get trace ? validate structure', () => {
    it('should execute simple Python code and return valid trace', async () => {
      const request: ExecutionRequest = {
        code: 'def add(a, b):\n    return a + b\n\nresult = add(2, 3)',
        language: 'python',
        input: { size: 2, data: [2, 3] },
        config: { maxSteps: 100, maxTimeMs: 5000, captureVariables: true },
      };

      const result = await client.execute(request);

      expect(result.status).toBe(ExecutionStatus.COMPLETED);
      expect(result.trace).toBeDefined();
      expect(result.trace!.metadata).toBeDefined();
      expect(result.trace!.metadata.traceId).toBeDefined();
      expect(result.trace!.metadata.version).toBe('1.0.0');
      expect(result.trace!.events).toBeDefined();
      expect(result.trace!.events.length).toBeGreaterThan(0);
    });

    it('should return trace with frame events', async () => {
      const request: ExecutionRequest = {
        code: 'x = 1\ny = 2\nz = x + y',
        language: 'python',
        config: { captureVariables: true, captureCallStack: true },
      };

      const result = await client.execute(request);

      expect(result.trace!.events.some(e => e.type === 'frame_start')).toBe(true);
      expect(result.trace!.events.some(e => e.type === 'frame_end')).toBe(true);
    });

    it('should return trace with variable events', async () => {
      const request: ExecutionRequest = {
        code: 'a = 10\nb = 20\nc = a + b',
        language: 'python',
        config: { captureVariables: true },
      };

      const result = await client.execute(request);

      const varEvents = result.trace!.events.filter(e => e.type.startsWith('variable_'));
      expect(varEvents.length).toBeGreaterThan(0);
      expect(varEvents.some(e => e.type === 'variable_declare')).toBe(true);
      expect(varEvents.some(e => e.type === 'variable_assign')).toBe(true);
    });

    it('should return trace with call stack events for functions', async () => {
      const request: ExecutionRequest = {
        code: 'def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\n\nfactorial(5)',
        language: 'python',
        config: { captureCallStack: true },
      };

      const result = await client.execute(request);

      expect(result.trace!.events.some(e => e.type === 'function_call')).toBe(true);
      expect(result.trace!.events.some(e => e.type === 'function_return')).toBe(true);
    });
  });

  describe('Syntax error handling', () => {
    it('should return failed status for syntax errors', async () => {
      const request: ExecutionRequest = {
        code: 'def foo(\n    return 1',
        language: 'python',
      };

      const result = await client.execute(request);

      expect(result.status).toBe(ExecutionStatus.FAILED);
      expect(result.error).toBeDefined();
      expect(result.error!.code).toBe('SYNTAX_ERROR');
    });

    it('should include error location in trace', async () => {
      const request: ExecutionRequest = {
        code: 'x = 1\n  y = 2\nz = 3',
        language: 'python',
      };

      const result = await client.execute(request);

      expect(result.trace).toBeDefined();
      const errorEvents = result.trace!.events.filter(e => e.type === 'error');
      expect(errorEvents.length).toBeGreaterThan(0);
      expect(errorEvents[0].location).toBeDefined();
    });
  });

  describe('Runtime error handling', () => {
    it('should return failed status for runtime errors', async () => {
      const request: ExecutionRequest = {
        code: 'x = 1 / 0',
        language: 'python',
      };

      const result = await client.execute(request);

      expect(result.status).toBe(ExecutionStatus.FAILED);
      expect(result.error).toBeDefined();
      expect(result.error!.code).toBe('RUNTIME_ERROR');
    });

    it('should include stack trace in error event', async () => {
      const request: ExecutionRequest = {
        code: 'def foo():\n    return 1 / 0\nfoo()',
        language: 'python',
      };

      const result = await client.execute(request);

      const errorEvents = result.trace!.events.filter(e => e.type === 'error');
      expect(errorEvents[0].stack).toBeDefined();
      expect(errorEvents[0].stack).toContain('foo');
    });

    it('should capture state up to error point', async () => {
      const request: ExecutionRequest = {
        code: 'a = 1\nb = 2\nc = a / 0',
        language: 'python',
        config: { captureVariables: true },
      };

      const result = await client.execute(request);

      const varEvents = result.trace!.events.filter(e => e.type.startsWith('variable_'));
      expect(varEvents.some(e => e.name === 'a' && e.value?.value === 1)).toBe(true);
      expect(varEvents.some(e => e.name === 'b' && e.value?.value === 2)).toBe(true);
    });
  });

  describe('Timeout handling', () => {
    it('should return timeout status for long-running code', async () => {
      const request: ExecutionRequest = {
        code: 'while True:\n    pass',
        language: 'python',
        config: { maxTimeMs: 100 },
      };

      const result = await client.execute(request);

      expect(result.status).toBe(ExecutionStatus.TIMEOUT);
      expect(result.error).toBeDefined();
      expect(result.error!.code).toBe('TIMEOUT');
    });

    it('should return partial trace on timeout', async () => {
      const request: ExecutionRequest = {
        code: 'i = 0\nwhile i < 1000000:\n    i += 1',
        language: 'python',
        config: { maxTimeMs: 50, captureVariables: true },
      };

      const result = await client.execute(request);

      expect(result.trace).toBeDefined();
      expect(result.trace!.events.length).toBeGreaterThan(0);
    });
  });

  describe('Memory limit handling', () => {
    it('should return memory-limit status for excessive memory', async () => {
      const request: ExecutionRequest = {
        code: 'data = []\nwhile True:\n    data.append(\"x\" * 1000000)',
        language: 'python',
        config: { maxMemoryBytes: 10485760 }, // 10MB
      };

      const result = await client.execute(request);

      expect(result.status).toBe(ExecutionStatus.MEMORY_LIMIT);
      expect(result.error).toBeDefined();
      expect(result.error!.code).toBe('MEMORY_LIMIT');
    });

    it('should capture memory events before limit', async () => {
      const request: ExecutionRequest = {
        code: 'arr = []\nfor i in range(1000):\n    arr.append(i)',
        language: 'python',
        config: { maxMemoryBytes: 1048576, captureMemory: true }, // 1MB
      };

      const result = await client.execute(request);

      const memEvents = result.trace!.events.filter(e => e.type.startsWith('memory_'));
      expect(memEvents.length).toBeGreaterThan(0);
    });
  });

  describe('Large output handling', () => {
    it('should handle large stdout output', async () => {
      const request: ExecutionRequest = {
        code: 'for i in range(10000):\n    print(i)',
        language: 'python',
        config: { maxTimeMs: 5000 },
      };

      const result = await client.execute(request);

      expect(result.status).toBe(ExecutionStatus.COMPLETED);
      expect(result.output).toBeDefined();
      expect(result.output!.stdout.length).toBeGreaterThan(10000);
    });

    it('should truncate output if exceeding limit', async () => {
      const request: ExecutionRequest = {
        code: 'print(\"x\" * 10000000)',
        language: 'python',
      };

      const result = await client.execute(request);

      expect(result.output!.stdout.length).toBeLessThanOrEqual(1048576); // 1MB default
    });
  });

  describe('Cancellation', () => {
    it('should cancel execution when requested', async () => {
      const request: ExecutionRequest = {
        code: 'import time\ntime.sleep(10)',
        language: 'python',
      };

      const execution = await client.executeAsync(request);

      // Cancel immediately
      await execution.cancel();

      const result = await execution.wait();
      expect(result.status).toBe(ExecutionStatus.CANCELLED);
    });

    it('should return partial trace on cancellation', async () => {
      const request: ExecutionRequest = {
        code: 'i = 0\nwhile True:\n    i += 1',
        language: 'python',
        config: { captureVariables: true },
      };

      const execution = await client.executeAsync(request);
      await new Promise(r => setTimeout(r, 100));
      await execution.cancel();

      const result = await execution.wait();
      expect(result.trace).toBeDefined();
      expect(result.trace!.events.length).toBeGreaterThan(0);
    });
  });
});
