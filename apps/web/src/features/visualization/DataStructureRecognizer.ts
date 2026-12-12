import { DataStructureType, RecognitionHint, RecognitionResult, VariableTrace, StructureSignature } from './types/recognition';

const NAME_PATTERNS: Record<DataStructureType, string[]> = {
  array: ['arr', 'array', 'list', 'items', 'elements', 'data', 'buffer', 'vector'],
  stack: ['stack', 'stk', 'callStack', 'call_stack', 'frames'],
  queue: ['queue', 'que', 'fifo', 'buffer', 'pending', 'tasks'],
  'linked-list': ['list', 'linkedList', 'linked_list', 'node', 'chain', 'll'],
  tree: ['tree', 'root', 'bst', 'avl', 'heap', 'trie', 'node'],
  graph: ['graph', 'network', 'adj', 'adjacency', 'edges', 'vertices', 'nodes'],
  'call-stack': ['callStack', 'call_stack', 'stack', 'frames', 'callFrames'],
  memory: ['memory', 'heap', 'alloc', 'pointer', 'ref', 'reference', 'blocks'],
  matrix: ['matrix', 'mat', 'grid', 'table', '2d', 'board'],
};

const OPERATION_PATTERNS: Record<DataStructureType, string[]> = {
  array: ['push', 'pop', 'shift', 'unshift', 'splice', 'slice', 'map', 'filter', 'reduce', 'forEach', 'indexOf', 'includes', 'sort', 'reverse', '[]', 'length'],
  stack: ['push', 'pop', 'peek', 'top', 'size', 'isEmpty', 'clear'],
  queue: ['enqueue', 'dequeue', 'front', 'rear', 'peek', 'size', 'isEmpty', 'clear'],
  'linked-list': ['insert', 'delete', 'append', 'prepend', 'find', 'remove', 'next', 'prev', 'head', 'tail'],
  tree: ['insert', 'delete', 'search', 'find', 'traverse', 'inorder', 'preorder', 'postorder', 'levelOrder', 'rotate', 'balance', 'left', 'right', 'root', 'parent', 'child'],
  graph: ['addNode', 'addEdge', 'removeNode', 'removeEdge', 'bfs', 'dfs', 'dijkstra', 'astar', 'shortestPath', 'neighbors', 'adjacent', 'visit'],
  'call-stack': ['call', 'return', 'push', 'pop', 'frame', 'function', 'recursive', 'depth'],
  memory: ['allocate', 'free', 'malloc', 'free', 'new', 'delete', 'reference', 'dereference', 'gc', 'collect'],
  matrix: ['multiply', 'transpose', 'determinant', 'inverse', 'row', 'col', 'cell', 'get', 'set'],
};

const TYPE_PATTERNS: Record<DataStructureType, string[]> = {
  array: ['Array', '[]', 'List', 'Vector', 'ArrayList'],
  stack: ['Stack', 'Deque'],
  queue: ['Queue', 'PriorityQueue', 'Deque'],
  'linked-list': ['LinkedList', 'Node', 'ListNode'],
  tree: ['TreeNode', 'BinaryTree', 'BST', 'AVLTree', 'Heap', 'TrieNode'],
  graph: ['Graph', 'AdjacencyList', 'AdjacencyMatrix', 'Node', 'Vertex', 'Edge'],
  'call-stack': ['CallFrame', 'StackFrame', 'Frame'],
  memory: ['MemoryBlock', 'Pointer', 'Reference', 'Allocation'],
  matrix: ['Matrix', 'number[][]', 'Array<Array<number>>'],
};

const STRUCTURE_SIGNATURES: StructureSignature[] = [
  {
    type: 'array',
    requiredOperations: ['[]', 'length'],
    optionalOperations: ['push', 'pop', 'map', 'filter', 'sort'],
    forbiddenOperations: ['enqueue', 'dequeue', 'rotate', 'balance'],
    structuralInvariants: [
      { check: (s) => Array.isArray(s), description: 'Must be array-like', severity: 'error' },
    ],
  },
  {
    type: 'stack',
    requiredOperations: ['push', 'pop'],
    optionalOperations: ['peek', 'size', 'isEmpty'],
    forbiddenOperations: ['enqueue', 'dequeue', 'left', 'right'],
    structuralInvariants: [
      { check: (s) => Array.isArray(s), description: 'Stack uses array storage', severity: 'info' },
    ],
  },
  {
    type: 'queue',
    requiredOperations: ['enqueue', 'dequeue'],
    optionalOperations: ['front', 'rear', 'peek', 'size'],
    forbiddenOperations: ['push', 'pop', 'rotate'],
    structuralInvariants: [
      { check: (s) => Array.isArray(s), description: 'Queue uses array storage', severity: 'info' },
    ],
  },
  {
    type: 'linked-list',
    requiredOperations: ['next'],
    optionalOperations: ['prev', 'head', 'tail', 'insert', 'delete'],
    forbiddenOperations: ['push', 'pop', 'enqueue', 'dequeue', 'rotate'],
    structuralInvariants: [
      { check: (s) => s && typeof s === 'object' && 'next' in s, description: 'Nodes have next pointer', severity: 'error' },
    ],
  },
  {
    type: 'tree',
    requiredOperations: ['left', 'right', 'root'],
    optionalOperations: ['parent', 'insert', 'delete', 'rotate', 'balance'],
    forbiddenOperations: ['push', 'pop', 'enqueue', 'dequeue', 'next'],
    structuralInvariants: [
      { check: (s) => s && typeof s === 'object' && ('left' in s || 'right' in s), description: 'Nodes have children', severity: 'error' },
    ],
  },
  {
    type: 'graph',
    requiredOperations: ['addNode', 'addEdge'],
    optionalOperations: ['bfs', 'dfs', 'dijkstra', 'neighbors', 'visit'],
    forbiddenOperations: ['push', 'pop', 'left', 'right', 'rotate'],
    structuralInvariants: [
      { check: (s) => s && typeof s === 'object' && ('nodes' in s || 'edges' in s), description: 'Graph has nodes and edges', severity: 'error' },
    ],
  },
  {
    type: 'call-stack',
    requiredOperations: ['call', 'return'],
    optionalOperations: ['frame', 'function', 'depth'],
    forbiddenOperations: ['push', 'pop', 'enqueue', 'dequeue', 'left', 'right'],
    structuralInvariants: [
      { check: (s) => Array.isArray(s), description: 'Call stack is array of frames', severity: 'error' },
    ],
  },
  {
    type: 'memory',
    requiredOperations: ['allocate', 'free'],
    optionalOperations: ['reference', 'dereference', 'gc'],
    forbiddenOperations: ['push', 'pop', 'left', 'right', 'rotate'],
    structuralInvariants: [
      { check: (s) => s && typeof s === 'object' && 'address' in s, description: 'Memory blocks have addresses', severity: 'error' },
    ],
  },
  {
    type: 'matrix',
    requiredOperations: ['row', 'col', 'multiply'],
    optionalOperations: ['transpose', 'determinant', 'inverse', 'get', 'set'],
    forbiddenOperations: ['push', 'pop', 'enqueue', 'dequeue', 'next', 'left', 'right'],
    structuralInvariants: [
      { check: (s) => Array.isArray(s) && Array.isArray(s[0]), description: 'Matrix is 2D array', severity: 'error' },
    ],
  },
];

export class DataStructureRecognizer {
  private config = {
    namePatterns: NAME_PATTERNS,
    operationPatterns: OPERATION_PATTERNS,
    typePatterns: TYPE_PATTERNS,
    minConfidence: 0.3,
    maxAlternatives: 3,
  };
  private variableTraces = new Map<string, VariableTrace>();
  private operationCounts = new Map<string, Map<string, number>>();

  reset(): void {
    this.variableTraces.clear();
    this.operationCounts.clear();
  }

  analyzeVariable(name: string, eventData: Record<string, unknown>, variableStates: Map<string, unknown>): RecognitionHint {
    let trace = this.variableTraces.get(name);
    if (!trace) {
      trace = {
        name,
        type: eventData.type as string || 'unknown',
        scope: eventData.scope as string || 'global',
        mutations: [],
        accesses: [],
        lifetime: { start: eventData.frame as number || 0, end: eventData.frame as number || 0 },
      };
      this.variableTraces.set(name, trace);
    }

    trace.lifetime.end = eventData.frame as number || trace.lifetime.end;

    if (eventData.operation) {
      trace.mutations.push({
        frame: eventData.frame as number,
        operation: eventData.operation as string,
        oldValue: eventData.oldValue,
        newValue: eventData.newValue,
        metadata: eventData.metadata as Record<string, unknown> | undefined,
      });

      const ops = this.operationCounts.get(name) || new Map();
      ops.set(eventData.operation as string, (ops.get(eventData.operation as string) || 0) + 1);
      this.operationCounts.set(name, ops);
    }

    if (eventData.access !== undefined) {
      trace.accesses.push({
        frame: eventData.frame as number,
        operation: eventData.accessOperation as string,
        index: eventData.index as number | string | undefined,
        metadata: eventData.metadata as Record<string, unknown> | undefined,
      });
    }

    return this.recognize(name, trace);
  }

  recognize(name: string, trace: VariableTrace): RecognitionHint {
    const scores = new Map<DataStructureType, number>();
    const evidence: RecognitionHint['evidence'] = [];

    for (const type of Object.keys(NAME_PATTERNS) as DataStructureType[]) {
      let score = 0;
      const patterns = NAME_PATTERNS[type];
      for (const pattern of patterns) {
        if (name.toLowerCase().includes(pattern.toLowerCase())) {
          score += 0.3;
          evidence.push({ type: 'name', description: "Variable name contains ''", weight: 0.3, matched: true });
        }
      }
      scores.set(type, score);
    }

    const ops = this.operationCounts.get(name) || new Map();
    for (const type of Object.keys(OPERATION_PATTERNS) as DataStructureType[]) {
      let score = scores.get(type) || 0;
      const patterns = OPERATION_PATTERNS[type];
      for (const pattern of patterns) {
        if (ops.has(pattern)) {
          const frequency = ops.get(pattern) || 0;
          score += Math.min(0.2 * frequency, 0.4);
          evidence.push({ type: 'operation', description: "Operation '' used  times", weight: 0.2, matched: true });
        }
      }
      scores.set(type, score);
    }

    const typeAnnotation = trace.type;
    for (const type of Object.keys(TYPE_PATTERNS) as DataStructureType[]) {
      let score = scores.get(type) || 0;
      const patterns = TYPE_PATTERNS[type];
      for (const pattern of patterns) {
        if (typeAnnotation.includes(pattern)) {
          score += 0.3;
          evidence.push({ type: 'type', description: "Type annotation matches ''", weight: 0.3, matched: true });
        }
      }
      scores.set(type, score);
    }

    for (const signature of STRUCTURE_SIGNATURES) {
      let score = scores.get(signature.type) || 0;
      let matchedRequired = 0;
      for (const op of signature.requiredOperations) {
        if (ops.has(op)) matchedRequired++;
      }
      if (matchedRequired === signature.requiredOperations.length) {
        score += 0.5;
        evidence.push({ type: 'structure', description: 'All required operations for  present', weight: 0.5, matched: true });
      } else if (matchedRequired > 0) {
        score += 0.2 * (matchedRequired / signature.requiredOperations.length);
      }
      scores.set(signature.type, score);
    }

    const sorted = Array.from(scores.entries()).sort((a, b) => b[1] - a[1]);
    const [bestType, bestScore] = sorted[0];
    const alternatives = sorted.slice(1, this.config.maxAlternatives + 1).map(([type, confidence]) => ({
      type,
      confidence,
      reason: 'Alternative classification; inspect confidence score',
    }));

    return {
      variableName: name,
      operations: Array.from(ops.keys()),
      typeAnnotations: [trace.type],
      accessPatterns: trace.accesses.map(a => ({ type: a.operation as RecognitionHint['accessPatterns'][0]['type'], frequency: 1, indices: a.index ? [a.index as number] : undefined })),
      mutations: trace.mutations.map(m => ({ type: m.operation as RecognitionHint['mutations'][0]['type'], target: trace.name, frequency: ops.get(m.operation) || 1 })),
    } as RecognitionHint;
  }

  getRecognitionResult(name: string): RecognitionResult | null {
    const trace = this.variableTraces.get(name);
    if (!trace) return null;

    const hint = this.recognize(name, trace);
    const scores = new Map<DataStructureType, number>();

    for (const type of Object.keys(NAME_PATTERNS) as DataStructureType[]) {
      let score = 0;
      for (const pattern of NAME_PATTERNS[type]) {
        if (name.toLowerCase().includes(pattern.toLowerCase())) score += 0.3;
      }
      for (const pattern of OPERATION_PATTERNS[type]) {
        const ops = this.operationCounts.get(name) || new Map();
        if (ops.has(pattern)) score += 0.2;
      }
      for (const pattern of TYPE_PATTERNS[type]) {
        if (trace.type.includes(pattern)) score += 0.3;
      }
      for (const sig of STRUCTURE_SIGNATURES) {
        if (sig.type === type) {
          const ops = this.operationCounts.get(name) || new Map();
          let matched = 0;
          for (const op of sig.requiredOperations) if (ops.has(op)) matched++;
          if (matched === sig.requiredOperations.length) score += 0.5;
        }
      }
      scores.set(type, score);
    }

    const sorted = Array.from(scores.entries()).sort((a, b) => b[1] - a[1]);
    const [bestType, bestScore] = sorted[0];

    if (bestScore < this.config.minConfidence) return null;

    return {
      type: bestType,
      confidence: Math.min(bestScore, 1),
      evidence: [],
      suggestedConfig: {},
      alternatives: sorted.slice(1, this.config.maxAlternatives + 1).map(([type, confidence]) => ({
        type,
        confidence,
        reason: 'Alternative classification; inspect confidence score',
      })),
    };
  }

  getAllRecognitions(): RecognitionResult[] {
    const results: RecognitionResult[] = [];
    for (const name of this.variableTraces.keys()) {
      const result = this.getRecognitionResult(name);
      if (result) results.push(result);
    }
    return results;
  }

  overrideRecognition(name: string, type: DataStructureType): void {
    const trace = this.variableTraces.get(name);
    if (trace) {
      trace.type = type;
    }
  }

  getVariableTrace(name: string): VariableTrace | undefined {
    return this.variableTraces.get(name);
  }
}

