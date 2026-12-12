import React, { useMemo } from 'react';
import { AmbientLight, DirectionalLight, HemisphereLight, PointLight, RectAreaLight, Color } from 'three';
import { ThemeMode } from '../../types/visualization';

interface SceneLightingProps {
  theme?: ThemeMode;
  intensity?: number;
  ambientIntensity?: number;
  directionalIntensity?: number;
  hemisphereIntensity?: number;
  showHelpers?: boolean;
}

const DARK_THEME_COLORS = {
  ambient: new Color('#1E293B'),
  directional: new Color('#F8FAFC'),
  hemisphereSky: new Color('#334155'),
  hemisphereGround: new Color('#0F172A'),
  point: new Color('#06B6D4'),
  rectArea: new Color('#7C3AED'),
};

const LIGHT_THEME_COLORS = {
  ambient: new Color('#E2E8F0'),
  directional: new Color('#1E293B'),
  hemisphereSky: new Color('#F8FAFC'),
  hemisphereGround: new Color('#E2E8F0'),
  point: new Color('#7C3AED'),
  rectArea: new Color('#06B6D4'),
};

export const SceneLighting: React.FC<SceneLightingProps> = ({
  theme = 'dark',
  intensity = 1,
  ambientIntensity = 0.5,
  directionalIntensity = 1,
  hemisphereIntensity = 0.5,
  showHelpers = false,
}) => {
  const colors = theme === 'dark' ? DARK_THEME_COLORS : LIGHT_THEME_COLORS;

  const ambientLight = useMemo(() => ({
    color: colors.ambient,
    intensity: ambientIntensity * intensity,
  }), [theme, ambientIntensity, intensity]);

  const directionalLight = useMemo(() => ({
    color: colors.directional,
    intensity: directionalIntensity * intensity,
    position: [5, 10, 7.5],
    castShadow: true,
    shadow: {
      mapSize: [2048, 2048],
      camera: { near: 0.5, far: 50, left: -10, right: 10, top: 10, bottom: -10 },
      bias: -0.001,
      normalBias: 0.02,
    },
  }), [theme, directionalIntensity, intensity]);

  const hemisphereLight = useMemo(() => ({
    color: colors.hemisphereSky,
    groundColor: colors.hemisphereGround,
    intensity: hemisphereIntensity * intensity,
    position: [0, 10, 0],
  }), [theme, hemisphereIntensity, intensity]);

  const pointLight = useMemo(() => ({
    color: colors.point,
    intensity: 0.3 * intensity,
    position: [-5, 5, -5],
    distance: 30,
    decay: 2,
  }), [theme, intensity]);

  const rectAreaLight = useMemo(() => ({
    color: colors.rectArea,
    intensity: 0.5 * intensity,
    width: 10,
    height: 10,
    position: [0, 5, 0],
    rotation: [-Math.PI / 2, 0, 0],
  }), [theme, intensity]);

  return (
    <>
      <ambientLight color={ambientLight.color} intensity={ambientLight.intensity} />
      <hemisphereLight
        color={hemisphereLight.color}
        groundColor={hemisphereLight.groundColor}
        intensity={hemisphereLight.intensity}
        position={hemisphereLight.position}
      />
      <directionalLight
        color={directionalLight.color}
        intensity={directionalLight.intensity}
        position={directionalLight.position}
        castShadow={directionalLight.castShadow}
        shadow-mapSize={directionalLight.shadow.mapSize}
        shadow-camera-near={directionalLight.shadow.camera.near}
        shadow-camera-far={directionalLight.shadow.camera.far}
        shadow-camera-left={directionalLight.shadow.camera.left}
        shadow-camera-right={directionalLight.shadow.camera.right}
        shadow-camera-top={directionalLight.shadow.camera.top}
        shadow-camera-bottom={directionalLight.shadow.camera.bottom}
        shadow-bias={directionalLight.shadow.bias}
        shadow-normalBias={directionalLight.shadow.normalBias}
      />
      <pointLight
        color={pointLight.color}
        intensity={pointLight.intensity}
        position={pointLight.position}
        distance={pointLight.distance}
        decay={pointLight.decay}
      />
      <rectAreaLight
        color={rectAreaLight.color}
        intensity={rectAreaLight.intensity}
        width={rectAreaLight.width}
        height={rectAreaLight.height}
        position={rectAreaLight.position}
        rotation={rectAreaLight.rotation}
      />
    </>
  );
};

export default SceneLighting;

