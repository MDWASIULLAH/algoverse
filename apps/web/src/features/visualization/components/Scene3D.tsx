import React, { useRef, useEffect, useMemo, useCallback, useState } from 'react';
import { Canvas, useFrame, useThree, extend } from '@react-three/fiber';
import { OrbitControls, Html, ContactShadows, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { SceneCamera } from './primitives/SceneCamera';
import { SceneLighting } from './primitives/SceneLighting';
import { SceneGrid } from './primitives/SceneGrid';
import { CharacterGuide3D } from './primitives/CharacterGuide3D';
import { useVisualizationStore } from '../stores/visualizationStore';
import { QualityLevel, ThemeMode, CameraState, SceneSettings } from '../types/visualization';

extend({ OrbitControls, Html, ContactShadows, PerformanceMonitor });

interface Scene3DProps {
  children: React.ReactNode;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
  camera?: Partial<CameraState>;
  settings?: Partial<SceneSettings>;
  onCameraChange?: (camera: CameraState) => void;
  onContextLost?: () => void;
  onContextRestored?: (gl: WebGLRenderingContext) => void;
  fallback?: React.ReactNode;
  className?: string;
}

const DEFAULT_CAMERA: CameraState = {
  position: { x: 0, y: 10, z: 15 },
  target: { x: 0, y: 0, z: 0 },
  zoom: 1,
};

const DEFAULT_SETTINGS: SceneSettings = {
  quality: 'high',
  theme: 'dark',
  showGrid: true,
  showAxes: true,
  reducedMotion: false,
  pixelRatio: Math.min(window.devicePixelRatio, 2),
  antialias: true,
};

export const Scene3D: React.FC<Scene3DProps> = ({
  children,
  width,
  height,
  style,
  camera: cameraProps,
  settings: settingsProps,
  onCameraChange,
  onContextLost,
  onContextRestored,
  fallback,
  className,
}) => {
  const quality = useVisualizationStore(s => s.quality);
  const theme = useVisualizationStore(s => s.theme);
  const sceneSettings = useVisualizationStore(s => s.sceneSettings);
  const isInitialized = useVisualizationStore(s => s.isInitialized);

  const camera = useMemo(() => ({ ...DEFAULT_CAMERA, ...cameraProps }), [cameraProps]);
  const settings = useMemo(() => ({ ...DEFAULT_SETTINGS, ...sceneSettings, ...settingsProps }), [sceneSettings, settingsProps]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [contextLost, setContextLost] = useState(false);
  const [fallbackMode, setFallbackMode] = useState(false);

  const handleContextLost = useCallback((event: Event) => {
    event.preventDefault();
    setContextLost(true);
    setTimeout(() => setFallbackMode(true), 1000);
    onContextLost?.();
  }, [onContextLost]);

  const handleContextRestored = useCallback((event: Event) => {
    setContextLost(false);
    setFallbackMode(false);
    onContextRestored?.((event as any).target?.getContext('webgl2') || (event as any).target?.getContext('webgl'));
  }, [onContextRestored]);

  if (fallbackMode && fallback) {
    return (
      <div style={{ width, height, ...style }} className={className}>
        {fallback}
      </div>
    );
  }

  return (
    <div style={{ width, height, ...style, position: 'relative' }} className={className}>
      <Canvas
        ref={canvasRef}
        camera={{ position: [camera.position.x, camera.position.y, camera.position.z], fov: 50, zoom: camera.zoom }}
        gl={{
          antialias: settings.antialias,
          alpha: true,
          preserveDrawingBuffer: false,
          powerPreference: 'high-performance',
          stencil: false,
          depth: true,
        }}
        pixelRatio={settings.pixelRatio}
        onCreated={({ gl }) => {
          gl.getContext().canvas.addEventListener('webglcontextlost', handleContextLost);
          gl.getContext().canvas.addEventListener('webglcontextrestored', handleContextRestored);
        }}
        onContextLost={handleContextLost}
        onContextRestored={handleContextRestored}
      >
        <SceneLighting theme={theme} intensity={quality === 'low' ? 0.5 : 1} />
        <SceneGrid
          theme={theme}
          showGrid={settings.showGrid}
          showAxes={settings.showAxes}
        />
        <ContactShadows opacity={0.15} scale={20} position={[0, -0.01, 0]} />

        {children}

        <SceneCamera
          position={new THREE.Vector3(camera.position.x, camera.position.y, camera.position.z)}
          target={new THREE.Vector3(camera.target.x, camera.target.y, camera.target.z)}
          zoom={camera.zoom}
          smooth={!settings.reducedMotion}
          onPositionChange={pos => onCameraChange?.({ ...camera, position: { x: pos.x, y: pos.y, z: pos.z } })}
          onTargetChange={tgt => onCameraChange?.({ ...camera, target: { x: tgt.x, y: tgt.y, z: tgt.z } })}
        />

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          enableDamping={true}
          dampingFactor={0.05}
          minDistance={2}
          maxDistance={50}
          minPolarAngle={0}
          maxPolarAngle={Math.PI}
          target={camera.target}
        />

        {quality === 'high' && <PerformanceMonitor />}
      </Canvas>

      {contextLost && !fallbackMode && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: theme === 'dark' ? 'rgba(15, 23, 42, 0.9)' : 'rgba(248, 250, 252, 0.9)',
          color: theme === 'dark' ? '#F8FAFC' : '#0F172A',
          zIndex: 10,
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>??</div>
            <div>WebGL context lost. Attempting to restore...</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Scene3D;

