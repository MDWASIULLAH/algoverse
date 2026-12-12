import { Trace, TraceEvent, DataStructureType, DataStructureState, Vector3, AnimationTrack, SceneObject, QualityLevel } from './types/visualization';
import { DataStructureRecognizer } from './DataStructureRecognizer';

export interface EngineConfig {
  maxObjects: number;
  enableInstancing: boolean;
  enableFrustumCulling: boolean;
  enableLevelOfDetail: boolean;
  snapshotInterval: number;
  maxSnapshots: number;
}

export interface Snapshot {
  frame: number;
  timestamp: number;
  objects: Map<string, SceneObject>;
  structures: Map<string, DataStructureState>;
  camera: Vector3;
}

export class VisualizationEngine {
  private config: EngineConfig;
  private recognizer: DataStructureRecognizer;
  private trace: Trace | null = null;
  private currentFrame = 0;
  private objects = new Map<string, SceneObject>();
  private structures = new Map<string, DataStructureState>();
  private animationTracks = new Map<string, AnimationTrack>();
  private snapshots: Snapshot[] = [];
  private snapshotTimer = 0;
  private objectPool = new Map<string, SceneObject[]>();
  private geometryCache = new Map<string, unknown>();
  private materialCache = new Map<string, unknown>();
  private frameCallbacks = new Set<(frame: number) => void>();
  private structureCallbacks = new Set<(structures: Map<string, DataStructureState>) => void>();
  private disposalCallbacks = new Set<(object: SceneObject) => void>();

  constructor(config: Partial<EngineConfig> = {}) {
    this.config = {
      maxObjects: config.maxObjects ?? 10000,
      enableInstancing: config.enableInstancing ?? true,
      enableFrustumCulling: config.enableFrustumCulling ?? true,
      enableLevelOfDetail: config.enableLevelOfDetail ?? true,
      snapshotInterval: config.snapshotInterval ?? 10,
      maxSnapshots: config.maxSnapshots ?? 100,
    };
    this.recognizer = new DataStructureRecognizer();
  }

  loadTrace(trace: Trace): void {
    this.trace = trace;
    this.currentFrame = 0;
    this.objects.clear();
    this.structures.clear();
    this.animationTracks.clear();
    this.snapshots = [];
    this.recognizer.reset();
    this.processTraceEvents(trace.events);
    this.createInitialSnapshots();
    this.notifyStructureCallbacks();
  }

  private processTraceEvents(events: TraceEvent[]): void {
    const variableStates = new Map<string, unknown>();
    const structureHints = new Map<string, { type: DataStructureType; confidence: number }>();

    for (const event of events) {
      if (event.type === 'variable' && event.data.name) {
        const name = event.data.name as string;
        variableStates.set(name, event.data.value);

        const hint = this.recognizer.analyzeVariable(name, event.data, variableStates);
        if (hint.confidence > 0.5) {
          structureHints.set(name, hint);
        }
      }
    }

    for (const [name, hint] of structureHints) {
      const state = this.reconstructStructure(name, hint.type, events);
      if (state) {
        this.structures.set(name, state);
      }
    }
  }

  private reconstructStructure(name: string, type: DataStructureType, events: TraceEvent[]): DataStructureState | null {
    const relevantEvents = events.filter(e => 
      e.metadata?.variables?.includes(name) || e.data.name === name
    );

    switch (type) {
      case 'array':
        return this.reconstructArray(name, relevantEvents);
      case 'stack':
        return this.reconstructStack(name, relevantEvents);
      case 'queue':
        return this.reconstructQueue(name, relevantEvents);
      case 'linked-list':
        return this.reconstructLinkedList(name, relevantEvents);
      case 'tree':
        return this.reconstructTree(name, relevantEvents);
      case 'graph':
        return this.reconstructGraph(name, relevantEvents);
      case 'call-stack':
        return this.reconstructCallStack(name, relevantEvents);
      case 'memory':
        return this.reconstructMemory(name, relevantEvents);
      case 'matrix':
        return this.reconstructMatrix(name, relevantEvents);
      default:
        return null;
    }
  }

  private reconstructArray(name: string, events: TraceEvent[]): DataStructureState {
    const arrayEvents = events.filter(e => e.metadata?.operation?.includes('array') || e.data.name === name);
    let data: unknown[] = [];
    const highlights: DataStructureState['highlights'] = [];
    const pointers: DataStructureState['pointers'] = [];

    for (const event of arrayEvents) {
      if (event.metadata?.operation === 'assign' && typeof event.data.index === 'number') {
        data[event.data.index] = event.data.value;
      } else if (event.metadata?.operation === 'swap' && Array.isArray(event.metadata.indices)) {
        const [i, j] = event.metadata.indices;
        [data[i], data[j]] = [data[j], data[i]];
        highlights.push({
          id: `swap-${event.frame}-${highlights.length}`,
          type: 'active',
          target: i,
          color: '#06B6D4',
          duration: 500,
        });
        highlights.push({
          id: `swap-${event.frame}-${highlights.length}`,
          type: 'active',
          target: j,
          color: '#06B6D4',
          duration: 500,
        });
      }
    }

    return {
      type: 'array',
      data,
      metadata: { length: data.length },
      highlights,
      pointers,
    };
  }

  private reconstructStack(name: string, events: TraceEvent[]): DataStructureState {
    let data: unknown[] = [];
    const highlights: DataStructureState['highlights'] = [];

    for (const event of events) {
      if (event.metadata?.operation === 'push') {
        data.push(event.data.value);
        highlights.push({
          id: `push-${event.frame}-${highlights.length}`,
          type: 'active',
          target: data.length - 1,
          color: '#22C55E',
          duration: 500,
        });
      } else if (event.metadata?.operation === 'pop') {
        highlights.push({
          id: `pop-${event.frame}-${highlights.length}`,
          type: 'active',
          target: data.length - 1,
          color: '#F59E0B',
          duration: 500,
        });
        data.pop();
      }
    }

    return {
      type: 'stack',
      data,
      metadata: { capacity: 10, size: data.length },
      highlights,
      pointers: [],
    };
  }

  private reconstructQueue(name: string, events: TraceEvent[]): DataStructureState {
    let data: unknown[] = [];
    const highlights: DataStructureState['highlights'] = [];
    const pointers: DataStructureState['pointers'] = [];

    for (const event of events) {
      if (event.metadata?.operation === 'enqueue') {
        data.push(event.data.value);
        highlights.push({
          id: `enqueue-${event.frame}-${highlights.length}`,
          type: 'active',
          target: data.length - 1,
          color: '#22C55E',
          duration: 500,
        });
        pointers.push({
          id: `ear-${event.frame}-${highlights.length}`,
          from: 'rear',
          to: data.length - 1,
          type: 'child',
          animated: true,
        });
      } else if (event.metadata?.operation === 'dequeue') {
        highlights.push({
          id: `dequeue-${event.frame}-${highlights.length}`,
          type: 'active',
          target: 0,
          color: '#F59E0B',
          duration: 500,
        });
        data.shift();
        pointers.push({
          id: `ront-${event.frame}-${highlights.length}`,
          from: 'front',
          to: 0,
          type: 'child',
          animated: true,
        });
      }
    }

    return {
      type: 'queue',
      data,
      metadata: { capacity: 10, size: data.length, front: 0, rear: data.length - 1 },
      highlights,
      pointers,
    };
  }

  private reconstructLinkedList(name: string, events: TraceEvent[]): DataStructureState {
    const nodes = new Map<string, { value: unknown; next: string | null; prev: string | null }>();
    let head: string | null = null;
    let tail: string | null = null;
    const highlights: DataStructureState['highlights'] = [];
    const pointers: DataStructureState['pointers'] = [];

    for (const event of events) {
      if (event.metadata?.operation === 'insert' && event.data.nodeId) {
        const id = event.data.nodeId as string;
        nodes.set(id, { value: event.data.value, next: event.data.next as string | null, prev: event.data.prev as string | null });
        if (!head) head = id;
        tail = id;
        highlights.push({ id: `insert-${event.frame}-${highlights.length}`, type: 'active', target: id, color: '#22C55E', duration: 500 });
      } else if (event.metadata?.operation === 'delete' && event.data.nodeId) {
        highlights.push({ id: `delete-${event.frame}-${highlights.length}`, type: 'active', target: event.data.nodeId, color: '#EF4444', duration: 500 });
        nodes.delete(event.data.nodeId as string);
      }
    }

    const data = Array.from(nodes.entries()).map(([id, node]) => ({ id, ...node }));

    return {
      type: 'linked-list',
      data,
      metadata: { head, tail, length: nodes.size },
      highlights,
      pointers,
    };
  }

  private reconstructTree(name: string, events: TraceEvent[]): DataStructureState {
    const nodes = new Map<string, { value: unknown; left: string | null; right: string | null; parent: string | null }>();
    let root: string | null = null;
    const highlights: DataStructureState['highlights'] = [];
    const pointers: DataStructureState['pointers'] = [];

    for (const event of events) {
      if (event.metadata?.operation === 'insert' && event.data.nodeId) {
        const id = event.data.nodeId as string;
        nodes.set(id, { value: event.data.value, left: null, right: null, parent: event.data.parent as string | null });
        if (!root) root = id;
        if (event.data.parent) {
          const parentNode = nodes.get(event.data.parent as string);
          if (parentNode) {
            if (event.data.side === 'left') parentNode.left = id;
            else parentNode.right = id;
            pointers.push({ id: `edge-${event.frame}-${highlights.length}`, from: event.data.parent, to: id, type: 'child', animated: true });
          }
        }
        highlights.push({ id: `insert-${event.frame}-${highlights.length}`, type: 'active', target: id, color: '#22C55E', duration: 500 });
      } else if (event.metadata?.operation === 'rotate') {
        highlights.push({ id: `otate-${event.frame}-${highlights.length}`, type: 'active', target: event.data.nodeId, color: '#F59E0B', duration: 800 });
      }
    }

    const data = Array.from(nodes.entries()).map(([id, node]) => ({ id, ...node }));

    return {
      type: 'tree',
      data,
      metadata: { root, type: 'binary' },
      highlights,
      pointers,
    };
  }

  private reconstructGraph(name: string, events: TraceEvent[]): DataStructureState {
    const nodes = new Map<string, { value: unknown; position: Vector3 }>();
    const edges = new Map<string, { from: string; to: string; weight: number; directed: boolean }>();
    const highlights: DataStructureState['highlights'] = [];

    for (const event of events) {
      if (event.metadata?.operation === 'addNode' && event.data.nodeId) {
        nodes.set(event.data.nodeId as string, { value: event.data.value, position: event.data.position as Vector3 });
        highlights.push({ id: `ddNode-${event.frame}-${highlights.length}`, type: 'active', target: event.data.nodeId, color: '#22C55E', duration: 500 });
      } else if (event.metadata?.operation === 'addEdge') {
        const edgeId = `${event.data.from}-${event.data.to}`;
        edges.set(edgeId, { from: event.data.from as string, to: event.data.to as string, weight: event.data.weight as number, directed: event.data.directed as boolean });
      } else if (event.metadata?.operation === 'visit') {
        highlights.push({ id: `isit-${event.frame}-${highlights.length}`, type: 'active', target: event.data.nodeId, color: '#06B6D4', duration: 500 });
      }
    }

    return {
      type: 'graph',
      data: { nodes: Array.from(nodes.entries()), edges: Array.from(edges.entries()) },
      metadata: { directed: false, weighted: true },
      highlights,
      pointers: [],
    };
  }

  private reconstructCallStack(name: string, events: TraceEvent[]): DataStructureState {
    const frames: Array<{ function: string; params: Record<string, unknown>; returnValue: unknown }> = [];
    const highlights: DataStructureState['highlights'] = [];

    for (const event of events) {
      if (event.metadata?.operation === 'call') {
        frames.push({ function: event.data.function as string, params: event.data.params as Record<string, unknown>, returnValue: undefined });
        highlights.push({ id: `call-${event.frame}-${highlights.length}`, type: 'active', target: frames.length - 1, color: '#7C3AED', duration: 500 });
      } else if (event.metadata?.operation === 'return') {
        if (frames.length > 0) {
          frames[frames.length - 1].returnValue = event.data.value;
          highlights.push({ id: `eturn-${event.frame}-${highlights.length}`, type: 'success', target: frames.length - 1, color: '#10B981', duration: 500 });
          frames.pop();
        }
      }
    }

    return {
      type: 'call-stack',
      data: frames,
      metadata: { maxDepth: 100, currentDepth: frames.length },
      highlights,
      pointers: [],
    };
  }

  private reconstructMemory(name: string, events: TraceEvent[]): DataStructureState {
    const blocks = new Map<string, { address: string; value: unknown; type: string; size: number; referenced: boolean }>();
    const highlights: DataStructureState['highlights'] = [];
    const pointers: DataStructureState['pointers'] = [];

    for (const event of events) {
      if (event.metadata?.operation === 'allocate') {
        blocks.set(event.data.address as string, { address: event.data.address as string, value: event.data.value, type: event.data.type as string, size: event.data.size as number, referenced: true });
        highlights.push({ id: `lloc-${event.frame}-${highlights.length}`, type: 'active', target: event.data.address, color: '#22C55E', duration: 500 });
      } else if (event.metadata?.operation === 'free') {
        highlights.push({ id: `ree-${event.frame}-${highlights.length}`, type: 'error', target: event.data.address, color: '#EF4444', duration: 500 });
        blocks.delete(event.data.address as string);
      } else if (event.metadata?.operation === 'reference') {
        pointers.push({ id: `ef-${event.frame}-${highlights.length}`, from: event.data.from as string, to: event.data.to as string, type: 'reference', animated: true });
      }
    }

    return {
      type: 'memory',
      data: Array.from(blocks.values()),
      metadata: { totalAllocated: blocks.size },
      highlights,
      pointers,
    };
  }

  private reconstructMatrix(name: string, events: TraceEvent[]): DataStructureState {
    let data: unknown[][] = [];
    const highlights: DataStructureState['highlights'] = [];

    for (const event of events) {
      if (event.metadata?.operation === 'set' && typeof event.data.row === 'number' && typeof event.data.col === 'number') {
        if (!data[event.data.row]) data[event.data.row] = [];
        data[event.data.row][event.data.col] = event.data.value;
      } else if (event.metadata?.operation === 'multiply') {
        highlights.push({ id: `multiply-${event.frame}-${highlights.length}`, type: 'active', target: 'matrix', color: '#7C3AED', duration: 1000 });
      }
    }

    return {
      type: 'matrix',
      data,
      metadata: { rows: data.length, cols: data[0]?.length ?? 0 },
      highlights,
      pointers: [],
    };
  }

  private createInitialSnapshots(): void {
    if (!this.trace) return;
    for (let i = 0; i <= this.trace.totalFrames; i += this.config.snapshotInterval) {
      this.createSnapshot(i);
    }
  }

  createSnapshot(frame: number): void {
    const snapshot: Snapshot = {
      frame,
      timestamp: Date.now(),
      objects: new Map(this.objects),
      structures: new Map(this.structures),
      camera: { x: 0, y: 10, z: 15 },
    };
    this.snapshots.push(snapshot);
    if (this.snapshots.length > this.config.maxSnapshots) {
      this.snapshots.shift();
    }
  }

  getSnapshot(frame: number): Snapshot | null {
    return this.snapshots.find(s => s.frame === frame) ?? null;
  }

  getLatestSnapshot(): Snapshot | null {
    return this.snapshots[this.snapshots.length - 1] ?? null;
  }

  stepForward(): number {
    if (!this.trace || this.currentFrame >= this.trace.totalFrames) return this.currentFrame;
    this.currentFrame++;
    this.applyFrame(this.currentFrame);
    this.notifyFrameCallbacks();
    return this.currentFrame;
  }

  stepBackward(): number {
    if (this.currentFrame <= 0) return this.currentFrame;
    this.currentFrame--;
    this.applyFrame(this.currentFrame);
    this.notifyFrameCallbacks();
    return this.currentFrame;
  }

  seekTo(frame: number): number {
    if (!this.trace) return this.currentFrame;
    this.currentFrame = Math.max(0, Math.min(frame, this.trace.totalFrames));
    this.applyFrame(this.currentFrame);
    this.notifyFrameCallbacks();
    return this.currentFrame;
  }

  private applyFrame(frame: number): void {
    if (!this.trace) return;
    const events = this.trace.events.filter(e => e.frame === frame);
    for (const event of events) {
      this.applyEvent(event);
    }
    if (frame % this.config.snapshotInterval === 0) {
      this.createSnapshot(frame);
    }
  }

  private applyEvent(event: TraceEvent): void {
    const structureName = event.metadata?.variables?.[0];
    if (!structureName) return;

    const structure = this.structures.get(structureName);
    if (!structure) return;

    switch (event.metadata?.operation) {
      case 'highlight':
        structure.highlights.push({
          id: `highlight-${event.frame}-${highlights.length}`,
          type: event.data.highlightType as DataStructureState['highlights'][0]['type'] || 'active',
          target: event.data.target,
          color: event.data.color as string,
          duration: event.data.duration as number,
        });
        break;
      case 'pointer':
        structure.pointers.push({
          id: `pointer-${event.frame}-${highlights.length}`,
          from: event.data.from,
          to: event.data.to,
          type: event.data.pointerType as DataStructureState['pointers'][0]['type'] || 'next',
          animated: true,
        });
        break;
    }
    this.notifyStructureCallbacks();
  }

  getCurrentFrame(): number {
    return this.currentFrame;
  }

  getTotalFrames(): number {
    return this.trace?.totalFrames ?? 0;
  }

  getObjects(): Map<string, SceneObject> {
    return this.objects;
  }

  getStructures(): Map<string, DataStructureState> {
    return this.structures;
  }

  getStructure(name: string): DataStructureState | undefined {
    return this.structures.get(name);
  }

  onFrameChange(callback: (frame: number) => void): () => void {
    this.frameCallbacks.add(callback);
    return () => this.frameCallbacks.delete(callback);
  }

  onStructureChange(callback: (structures: Map<string, DataStructureState>) => void): () => void {
    this.structureCallbacks.add(callback);
    return () => this.structureCallbacks.delete(callback);
  }

  onObjectDisposal(callback: (object: SceneObject) => void): () => void {
    this.disposalCallbacks.add(callback);
    return () => this.disposalCallbacks.delete(callback);
  }

  private notifyFrameCallbacks(): void {
    for (const callback of this.frameCallbacks) {
      callback(this.currentFrame);
    }
  }

  private notifyStructureCallbacks(): void {
    for (const callback of this.structureCallbacks) {
      callback(this.structures);
    }
  }

  notifyObjectDisposal(object: SceneObject): void {
    for (const callback of this.disposalCallbacks) {
      callback(object);
    }
  }

  acquireObject(type: string): SceneObject | null {
    const pool = this.objectPool.get(type);
    if (pool && pool.length > 0) {
      return pool.pop() ?? null;
    }
    return null;
  }

  releaseObject(object: SceneObject): void {
    if (this.objects.size >= this.config.maxObjects) {
      this.disposeObject(object);
      return;
    }
    const pool = this.objectPool.get(object.type) ?? [];
    pool.push(object);
    this.objectPool.set(object.type, pool);
  }

  disposeObject(object: SceneObject): void {
    this.objects.delete(object.id);
    this.notifyObjectDisposal(object);
  }

  getGeometry(key: string): unknown | undefined {
    return this.geometryCache.get(key);
  }

  setGeometry(key: string, geometry: unknown): void {
    this.geometryCache.set(key, geometry);
  }

  getMaterial(key: string): unknown | undefined {
    return this.materialCache.get(key);
  }

  setMaterial(key: string, material: unknown): void {
    this.materialCache.set(key, material);
  }

  setQuality(quality: QualityLevel): void {
    this.config.enableInstancing = quality !== 'low';
    this.config.enableFrustumCulling = quality !== 'low';
    this.config.enableLevelOfDetail = quality === 'high';
  }

  dispose(): void {
    this.objects.clear();
    this.structures.clear();
    this.animationTracks.clear();
    this.snapshots = [];
    this.objectPool.clear();
    this.geometryCache.clear();
    this.materialCache.clear();
    this.frameCallbacks.clear();
    this.structureCallbacks.clear();
    this.disposalCallbacks.clear();
  }
}

