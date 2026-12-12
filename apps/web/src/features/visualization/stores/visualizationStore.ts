import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import {
  DataStructureType,
  QualityLevel,
  ThemeMode,
  PlaybackState,
  AnimationSpeed,
  CameraState,
  SceneSettings,
  Trace,
  DataStructureState,
  PerformanceMetrics,
  VisualizationConfig,
} from '../types/visualization';

interface VisualizationStore {
  trace: Trace | null;
  playbackState: PlaybackState;
  animationSpeed: AnimationSpeed;
  currentFrame: number;
  totalFrames: number;
  loop: boolean;
  recognizedStructures: Map<string, DataStructureState>;
  selectedStructureId: string | null;
  cameraState: CameraState;
  sceneSettings: SceneSettings;
  quality: QualityLevel;
  theme: ThemeMode;
  config: VisualizationConfig;
  performanceMetrics: PerformanceMetrics;
  isInitialized: boolean;
  error: string | null;

  setTrace: (trace: Trace | null) => void;
  setPlaybackState: (state: PlaybackState) => void;
  setAnimationSpeed: (speed: AnimationSpeed) => void;
  setCurrentFrame: (frame: number) => void;
  setLoop: (loop: boolean) => void;
  addRecognizedStructure: (id: string, structure: DataStructureState) => void;
  removeRecognizedStructure: (id: string) => void;
  setSelectedStructure: (id: string | null) => void;
  setCameraState: (camera: Partial<CameraState>) => void;
  setSceneSettings: (settings: Partial<SceneSettings>) => void;
  setQuality: (quality: QualityLevel) => void;
  setTheme: (theme: ThemeMode) => void;
  updateConfig: (config: Partial<VisualizationConfig>) => void;
  updatePerformanceMetrics: (metrics: Partial<PerformanceMetrics>) => void;
  setInitialized: (initialized: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const defaultCameraState: CameraState = {
  position: { x: 0, y: 10, z: 15 },
  target: { x: 0, y: 0, z: 0 },
  zoom: 1,
};

const defaultSceneSettings: SceneSettings = {
  quality: 'high',
  theme: 'dark',
  showGrid: true,
  showAxes: true,
  reducedMotion: false,
  pixelRatio: Math.min(window.devicePixelRatio, 2),
  antialias: true,
};

const defaultConfig: VisualizationConfig = {
  cellSize: 1,
  cellSpacing: 0.1,
  colors: {
    primary: '#00D4FF',
    secondary: '#7C3AED',
    accent: '#22C55E',
    highlight: '#06B6D4',
    comparison: '#F59E0B',
    error: '#EF4444',
    success: '#10B981',
    background: '#0F172A',
    grid: '#1E293B',
    text: '#F8FAFC',
  },
  animationDuration: 500,
  easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
};

const defaultPerformanceMetrics: PerformanceMetrics = {
  fps: 60,
  frameTime: 16.67,
  drawCalls: 0,
  triangles: 0,
  geometries: 0,
  textures: 0,
  memory: 0,
};

export const useVisualizationStore = create<VisualizationStore>()(
  subscribeWithSelector((set, get) => ({
    trace: null,
    playbackState: 'stopped',
    animationSpeed: 1,
    currentFrame: 0,
    totalFrames: 0,
    loop: false,
    recognizedStructures: new Map(),
    selectedStructureId: null,
    cameraState: defaultCameraState,
    sceneSettings: defaultSceneSettings,
    quality: 'high',
    theme: 'dark',
    config: defaultConfig,
    performanceMetrics: defaultPerformanceMetrics,
    isInitialized: false,
    error: null,

    setTrace: (trace) =>
      set({
        trace,
        totalFrames: trace?.totalFrames ?? 0,
        currentFrame: 0,
        recognizedStructures: new Map(),
        selectedStructureId: null,
        error: null,
      }),

    setPlaybackState: (state) => set({ playbackState: state }),

    setAnimationSpeed: (speed) => set({ animationSpeed: speed }),

    setCurrentFrame: (frame) => {
      const { totalFrames } = get();
      set({ currentFrame: Math.max(0, Math.min(frame, totalFrames)) });
    },

    setLoop: (loop) => set({ loop }),

    addRecognizedStructure: (id, structure) =>
      set((state) => {
        const newMap = new Map(state.recognizedStructures);
        newMap.set(id, structure);
        return { recognizedStructures: newMap };
      }),

    removeRecognizedStructure: (id) =>
      set((state) => {
        const newMap = new Map(state.recognizedStructures);
        newMap.delete(id);
        return { recognizedStructures: newMap };
      }),

    setSelectedStructure: (id) => set({ selectedStructureId: id }),

    setCameraState: (camera) =>
      set((state) => ({
        cameraState: { ...state.cameraState, ...camera },
      })),

    setSceneSettings: (settings) =>
      set((state) => ({
        sceneSettings: { ...state.sceneSettings, ...settings },
        quality: settings.quality ?? state.quality,
        theme: settings.theme ?? state.theme,
      })),

    setQuality: (quality) =>
      set((state) => ({
        quality,
        sceneSettings: { ...state.sceneSettings, quality },
      })),

    setTheme: (theme) =>
      set((state) => ({
        theme,
        sceneSettings: { ...state.sceneSettings, theme },
      })),

    updateConfig: (config) =>
      set((state) => ({
        config: { ...state.config, ...config },
      })),

    updatePerformanceMetrics: (metrics) =>
      set((state) => ({
        performanceMetrics: { ...state.performanceMetrics, ...metrics },
      })),

    setInitialized: (initialized) => set({ isInitialized: initialized }),

    setError: (error) => set({ error }),

    reset: () =>
      set({
        trace: null,
        playbackState: 'stopped',
        animationSpeed: 1,
        currentFrame: 0,
        totalFrames: 0,
        loop: false,
        recognizedStructures: new Map(),
        selectedStructureId: null,
        cameraState: defaultCameraState,
        sceneSettings: defaultSceneSettings,
        quality: 'high',
        theme: 'dark',
        config: defaultConfig,
        performanceMetrics: defaultPerformanceMetrics,
        isInitialized: false,
        error: null,
      }),
  }))
);

export const selectTrace = (state: VisualizationStore) => state.trace;
export const selectPlaybackState = (state: VisualizationStore) => state.playbackState;
export const selectAnimationSpeed = (state: VisualizationStore) => state.animationSpeed;
export const selectCurrentFrame = (state: VisualizationStore) => state.currentFrame;
export const selectTotalFrames = (state: VisualizationStore) => state.totalFrames;
export const selectLoop = (state: VisualizationStore) => state.loop;
export const selectRecognizedStructures = (state: VisualizationStore) => state.recognizedStructures;
export const selectSelectedStructure = (state: VisualizationStore) =>
  state.selectedStructureId ? state.recognizedStructures.get(state.selectedStructureId) : null;
export const selectCameraState = (state: VisualizationStore) => state.cameraState;
export const selectSceneSettings = (state: VisualizationStore) => state.sceneSettings;
export const selectQuality = (state: VisualizationStore) => state.quality;
export const selectTheme = (state: VisualizationStore) => state.theme;
export const selectConfig = (state: VisualizationStore) => state.config;
export const selectPerformanceMetrics = (state: VisualizationStore) => state.performanceMetrics;
export const selectIsInitialized = (state: VisualizationStore) => state.isInitialized;
export const selectError = (state: VisualizationStore) => state.error;

