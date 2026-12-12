import { useCallback, useEffect, useRef, useState } from 'react';
import { useVisualizationStore, selectTrace, selectPlaybackState, selectAnimationSpeed, selectCurrentFrame, selectTotalFrames, selectLoop, selectRecognizedStructures, selectSelectedStructure, selectCameraState, selectSceneSettings, selectQuality, selectTheme, selectConfig, selectPerformanceMetrics, selectIsInitialized, selectError } from '../stores/visualizationStore';
import { VisualizationEngine } from '../VisualizationEngine';
import { TracePlayer } from '../TracePlayer';
import { SceneManager } from '../SceneManager';
import { Trace, DataStructureState, QualityLevel, ThemeMode, PlaybackState, AnimationSpeed, CameraState, SceneSettings, VisualizationConfig, PerformanceMetrics } from '../types/visualization';
import * as THREE from 'three';

export interface UseVisualizationReturn {
  trace: Trace | null;
  playbackState: PlaybackState;
  animationSpeed: AnimationSpeed;
  currentFrame: number;
  totalFrames: number;
  loop: boolean;
  recognizedStructures: Map<string, DataStructureState>;
  selectedStructure: DataStructureState | null;
  cameraState: CameraState;
  sceneSettings: SceneSettings;
  quality: QualityLevel;
  theme: ThemeMode;
  config: VisualizationConfig;
  performanceMetrics: PerformanceMetrics;
  isInitialized: boolean;
  error: string | null;
  engine: VisualizationEngine | null;
  player: TracePlayer | null;
  sceneManager: SceneManager | null;
  initialize: (canvas: HTMLCanvasElement) => void;
  loadTrace: (trace: Trace) => void;
  play: () => void;
  pause: () => void;
  stop: () => void;
  stepForward: () => number;
  stepBackward: () => number;
  seekTo: (frame: number) => number;
  setSpeed: (speed: AnimationSpeed) => void;
  setLoop: (loop: boolean) => void;
  setQuality: (quality: QualityLevel) => void;
  setTheme: (theme: ThemeMode) => void;
  setCameraState: (camera: Partial<CameraState>) => void;
  setSceneSettings: (settings: Partial<SceneSettings>) => void;
  updateConfig: (config: Partial<VisualizationConfig>) => void;
  selectStructure: (id: string | null) => void;
  dispose: () => void;
}

export function useVisualization(): UseVisualizationReturn {
  const trace = useVisualizationStore(selectTrace);
  const playbackState = useVisualizationStore(selectPlaybackState);
  const animationSpeed = useVisualizationStore(selectAnimationSpeed);
  const currentFrame = useVisualizationStore(selectCurrentFrame);
  const totalFrames = useVisualizationStore(selectTotalFrames);
  const loop = useVisualizationStore(selectLoop);
  const recognizedStructures = useVisualizationStore(selectRecognizedStructures);
  const selectedStructure = useVisualizationStore(selectSelectedStructure);
  const cameraState = useVisualizationStore(selectCameraState);
  const sceneSettings = useVisualizationStore(selectSceneSettings);
  const quality = useVisualizationStore(selectQuality);
  const theme = useVisualizationStore(selectTheme);
  const config = useVisualizationStore(selectConfig);
  const performanceMetrics = useVisualizationStore(selectPerformanceMetrics);
  const isInitialized = useVisualizationStore(selectIsInitialized);
  const error = useVisualizationStore(selectError);

  const engineRef = useRef<VisualizationEngine | null>(null);
  const playerRef = useRef<TracePlayer | null>(null);
  const sceneManagerRef = useRef<SceneManager | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const frameCountRef = useRef<number>(0);

  const initialize = useCallback((canvas: HTMLCanvasElement) => {
    if (isInitialized) return;

    canvasRef.current = canvas;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(0, 10, 15);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: sceneSettings.antialias,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    rendererRef.current = renderer;

    const engine = new VisualizationEngine();
    engineRef.current = engine;

    const sceneManager = new SceneManager(scene, camera, renderer);
    sceneManagerRef.current = sceneManager;

    const player = new TracePlayer({
      engine,
      onFrameChange: (frame, events) => {
        useVisualizationStore.getState().setCurrentFrame(frame);
      },
      onStateChange: (state) => {
        useVisualizationStore.getState().setPlaybackState(state);
      },
    });
    playerRef.current = player;

    engine.onFrameChange((frame) => {
      useVisualizationStore.getState().setCurrentFrame(frame);
    });

    engine.onStructureChange((structures) => {
      for (const [id, structure] of structures) {
        useVisualizationStore.getState().addRecognizedStructure(id, structure);
      }
    });

    const handleResize = () => {
      if (!canvasRef.current || !cameraRef.current || !rendererRef.current) return;
      const width = canvasRef.current.clientWidth;
      const height = canvasRef.current.clientHeight;
      cameraRef.current.aspect = width / height;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    const animate = (time: number) => {
      animationFrameRef.current = requestAnimationFrame(animate);
      const delta = (time - lastTimeRef.current) / 1000;
      lastTimeRef.current = time;
      frameCountRef.current++;

      if (frameCountRef.current % 60 === 0) {
        const fps = Math.round(1 / delta);
        const frameTime = delta * 1000;
        const info = rendererRef.current?.info;
        useVisualizationStore.getState().updatePerformanceMetrics({
          fps,
          frameTime,
          drawCalls: info?.render?.calls ?? 0,
          triangles: info?.render?.triangles ?? 0,
          geometries: info?.memory?.geometries ?? 0,
          textures: info?.memory?.textures ?? 0,
        });
      }

      rendererRef.current?.render(scene, camera);
    };

    animate(performance.now());

    useVisualizationStore.getState().setInitialized(true);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      playerRef.current?.dispose();
      engineRef.current?.dispose();
      sceneManagerRef.current?.dispose();
      rendererRef.current?.dispose();
      rendererRef.current?.forceContextLoss();
      canvasRef.current = null;
      useVisualizationStore.getState().setInitialized(false);
    };
  }, [isInitialized, sceneSettings.antialias]);

  const loadTrace = useCallback((trace: Trace) => {
    useVisualizationStore.getState().setTrace(trace);
    playerRef.current?.loadTrace(trace);
  }, []);

  const play = useCallback(() => {
    playerRef.current?.play();
  }, []);

  const pause = useCallback(() => {
    playerRef.current?.pause();
  }, []);

  const stop = useCallback(() => {
    playerRef.current?.stop();
  }, []);

  const stepForward = useCallback(() => {
    return playerRef.current?.stepForward() ?? 0;
  }, []);

  const stepBackward = useCallback(() => {
    return playerRef.current?.stepBackward() ?? 0;
  }, []);

  const seekTo = useCallback((frame: number) => {
    return playerRef.current?.seekTo(frame) ?? 0;
  }, []);

  const setSpeed = useCallback((speed: AnimationSpeed) => {
    useVisualizationStore.getState().setAnimationSpeed(speed);
    playerRef.current?.setSpeed(speed);
  }, []);

  const setLoop = useCallback((loop: boolean) => {
    useVisualizationStore.getState().setLoop(loop);
    playerRef.current?.setLoop(loop);
  }, []);

  const setQuality = useCallback((quality: QualityLevel) => {
    useVisualizationStore.getState().setQuality(quality);
    sceneManagerRef.current?.setQuality(quality);
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    useVisualizationStore.getState().setTheme(theme);
  }, []);

  const setCameraState = useCallback((camera: Partial<CameraState>) => {
    useVisualizationStore.getState().setCameraState(camera);
    if (cameraRef.current && camera.position) {
      cameraRef.current.position.set(camera.position.x, camera.position.y, camera.position.z);
    }
    if (cameraRef.current && camera.target) {
      cameraRef.current.lookAt(camera.target.x, camera.target.y, camera.target.z);
    }
  }, []);

  const setSceneSettings = useCallback((settings: Partial<SceneSettings>) => {
    useVisualizationStore.getState().setSceneSettings(settings);
  }, []);

  const updateConfig = useCallback((config: Partial<VisualizationConfig>) => {
    useVisualizationStore.getState().updateConfig(config);
  }, []);

  const selectStructure = useCallback((id: string | null) => {
    useVisualizationStore.getState().setSelectedStructure(id);
  }, []);

  const dispose = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    playerRef.current?.dispose();
    engineRef.current?.dispose();
    sceneManagerRef.current?.dispose();
    rendererRef.current?.dispose();
    rendererRef.current?.forceContextLoss();
    useVisualizationStore.getState().reset();
  }, []);

  return {
    trace,
    playbackState,
    animationSpeed,
    currentFrame,
    totalFrames,
    loop,
    recognizedStructures,
    selectedStructure,
    cameraState,
    sceneSettings,
    quality,
    theme,
    config,
    performanceMetrics,
    isInitialized,
    error,
    engine: engineRef.current,
    player: playerRef.current,
    sceneManager: sceneManagerRef.current,
    initialize,
    loadTrace,
    play,
    pause,
    stop,
    stepForward,
    stepBackward,
    seekTo,
    setSpeed,
    setLoop,
    setQuality,
    setTheme,
    setCameraState,
    setSceneSettings,
    updateConfig,
    selectStructure,
    dispose,
  };
}

