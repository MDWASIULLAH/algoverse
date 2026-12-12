export type DataStructureType =
  | 'array'
  | 'stack'
  | 'queue'
  | 'linked-list'
  | 'tree'
  | 'graph'
  | 'call-stack'
  | 'memory'
  | 'matrix';

export type QualityLevel = 'low' | 'medium' | 'high';

export type ThemeMode = 'dark' | 'light';

export type PlaybackState = 'playing' | 'paused' | 'stopped';

export type AnimationSpeed = 0.1 | 0.25 | 0.5 | 0.75 | 1 | 1.5 | 2 | 3 | 4 | 5;

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface Color {
  r: number;
  g: number;
  b: number;
}

export interface CameraState {
  position: Vector3;
  target: Vector3;
  zoom: number;
}

export interface SceneSettings {
  quality: QualityLevel;
  theme: ThemeMode;
  showGrid: boolean;
  showAxes: boolean;
  reducedMotion: boolean;
  pixelRatio: number;
  antialias: boolean;
}

export interface PlaybackControls {
  state: PlaybackState;
  speed: AnimationSpeed;
  currentFrame: number;
  totalFrames: number;
  loop: boolean;
  onFrameChange: (frame: number) => void;
  onStateChange: (state: PlaybackState) => void;
}

export interface VisualizationConfig {
  cellSize: number;
  cellSpacing: number;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    highlight: string;
    comparison: string;
    error: string;
    success: string;
    background: string;
    grid: string;
    text: string;
  };
  animationDuration: number;
  easing: string;
}

export interface TraceEvent {
  id: string;
  type: 'variable' | 'operation' | 'call' | 'return' | 'branch' | 'loop' | 'memory';
  timestamp: number;
  frame: number;
  data: Record<string, unknown>;
  metadata?: {
    dataStructure?: DataStructureType;
    operation?: string;
    indices?: number[];
    variables?: string[];
  };
}

export interface Trace {
  id: string;
  name: string;
  events: TraceEvent[];
  totalFrames: number;
  metadata: {
    language: string;
    algorithm: string;
    complexity: string;
    dataStructures: DataStructureType[];
  };
}

export interface DataStructureState {
  type: DataStructureType;
  data: unknown;
  metadata: Record<string, unknown>;
  highlights: Highlight[];
  pointers: Pointer[];
}

export interface Highlight {
  id: string;
  type: 'active' | 'comparison' | 'search' | 'path' | 'error' | 'success';
  target: string | number;
  color: string;
  duration: number;
}

export interface Pointer {
  id: string;
  from: string | number;
  to: string | number;
  type: 'next' | 'prev' | 'left' | 'right' | 'parent' | 'child' | 'reference';
  animated: boolean;
}

export interface SceneObject {
  id: string;
  type: string;
  position: Vector3;
  rotation: Vector3;
  scale: Vector3;
  visible: boolean;
  userData: Record<string, unknown>;
}

export interface AnimationKeyframe {
  frame: number;
  properties: Record<string, unknown>;
  easing?: string;
}

export interface AnimationTrack {
  objectId: string;
  keyframes: AnimationKeyframe[];
  loop: boolean;
}

export interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  drawCalls: number;
  triangles: number;
  geometries: number;
  textures: number;
  memory: number;
}

export interface WebGLContextState {
  isLost: boolean;
  restoreAttempts: number;
  maxRestoreAttempts: number;
}

export interface FallbackCanvasState {
  enabled: boolean;
  context: CanvasRenderingContext2D | null;
  width: number;
  height: number;
}

