import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useVisualizationStore } from '../stores/visualizationStore';
import { CameraState, SceneSettings, Vector3 } from '../types/visualization';

export interface UseScene3DReturn {
  scene: THREE.Scene | null;
  camera: THREE.PerspectiveCamera | null;
  renderer: THREE.WebGLRenderer | null;
  canvas: HTMLCanvasElement | null;
  cameraState: CameraState;
  sceneSettings: SceneSettings;
  setCameraPosition: (position: Vector3) => void;
  setCameraTarget: (target: Vector3) => void;
  setCameraZoom: (zoom: number) => void;
  resetCamera: () => void;
  setSceneSettings: (settings: Partial<SceneSettings>) => void;
  onResize: () => void;
}

export function useScene3D(): UseScene3DReturn {
  const cameraState = useVisualizationStore(s => s.cameraState);
  const sceneSettings = useVisualizationStore(s => s.sceneSettings);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<any>(null);

  const setCameraPosition = useCallback((position: Vector3) => {
    if (cameraRef.current) {
      cameraRef.current.position.set(position.x, position.y, position.z);
      useVisualizationStore.getState().setCameraState({ position });
    }
  }, []);

  const setCameraTarget = useCallback((target: Vector3) => {
    if (cameraRef.current) {
      cameraRef.current.lookAt(target.x, target.y, target.z);
      useVisualizationStore.getState().setCameraState({ target });
    }
  }, []);

  const setCameraZoom = useCallback((zoom: number) => {
    if (cameraRef.current) {
      cameraRef.current.zoom = zoom;
      cameraRef.current.updateProjectionMatrix();
      useVisualizationStore.getState().setCameraState({ zoom });
    }
  }, []);

  const resetCamera = useCallback(() => {
    const defaultPosition: Vector3 = { x: 0, y: 10, z: 15 };
    const defaultTarget: Vector3 = { x: 0, y: 0, z: 0 };
    const defaultZoom = 1;
    if (cameraRef.current) {
      cameraRef.current.position.set(defaultPosition.x, defaultPosition.y, defaultPosition.z);
      cameraRef.current.lookAt(defaultTarget.x, defaultTarget.y, defaultTarget.z);
      cameraRef.current.zoom = defaultZoom;
      cameraRef.current.updateProjectionMatrix();
    }
    useVisualizationStore.getState().setCameraState({
      position: defaultPosition,
      target: defaultTarget,
      zoom: defaultZoom,
    });
  }, []);

  const setSceneSettings = useCallback((settings: Partial<SceneSettings>) => {
    useVisualizationStore.getState().setSceneSettings(settings);
  }, []);

  const onResize = useCallback(() => {
    if (canvasRef.current && cameraRef.current && rendererRef.current) {
      const width = canvasRef.current.clientWidth;
      const height = canvasRef.current.clientHeight;
      cameraRef.current.aspect = width / height;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(width, height);
    }
  }, []);

  return {
    scene: sceneRef.current,
    camera: cameraRef.current,
    renderer: rendererRef.current,
    canvas: canvasRef.current,
    cameraState,
    sceneSettings,
    setCameraPosition,
    setCameraTarget,
    setCameraZoom,
    resetCamera,
    setSceneSettings,
    onResize,
  };
}

