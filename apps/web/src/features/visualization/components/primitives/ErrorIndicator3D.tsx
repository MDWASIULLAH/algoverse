import React, { useRef, useEffect, useMemo } from 'react';
import { ConeGeometry, MeshStandardMaterial, Mesh, Group, Vector3, Color, RingGeometry, SphereGeometry } from 'three';
import { Text } from '@react-three/drei';

interface ErrorIndicator3DProps {
  message: string;
  type?: 'error' | 'warning' | 'info';
  position?: Vector3;
  size?: number;
  animated?: boolean;
  autoDismiss?: number;
}

const TYPE_COLORS: Record<string, string> = {
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#06B6D4',
};

const TYPE_ICONS: Record<string, string> = {
  error: '?',
  warning: '?',
  info: '?',
};

export const ErrorIndicator3D: React.FC<ErrorIndicator3DProps> = ({
  message,
  type = 'error',
  position = new Vector3(0, 2, 0),
  size = 0.5,
  animated = true,
  autoDismiss,
}) => {
  const groupRef = useRef<Group>(null);
  const iconRef = useRef<Mesh>(null);

  useEffect(() => {
    if (autoDismiss) {
      const timer = setTimeout(() => {
        if (groupRef.current) {
          groupRef.current.scale.set(0, 0, 0);
        }
      }, autoDismiss);
      return () => clearTimeout(timer);
    }
  }, [autoDismiss]);

  useEffect(() => {
    if (!iconRef.current || !animated) return;
    const mesh = iconRef.current;
    const targetColor = TYPE_COLORS[type] || TYPE_COLORS.error;
    const duration = 300;
    const startTime = Date.now();
    const startColor = new Color().copy(mesh.material.color);
    const startEmissive = new Color().copy((mesh.material as MeshStandardMaterial).emissive);

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      mesh.material.color.lerpColors(startColor, new Color(targetColor), eased);
      (mesh.material as MeshStandardMaterial).emissive.lerpColors(startEmissive, new Color(targetColor), eased);
      if (progress < 1) requestAnimationFrame(animate);
    };
    animate();
  }, [type, animated]);

  const iconGeometry = useMemo(() => new SphereGeometry(size * 0.6, 16, 16), [size]);
  const iconMaterial = useMemo(() => new MeshStandardMaterial({
    color: TYPE_COLORS[type] || TYPE_COLORS.error,
    emissive: TYPE_COLORS[type] || TYPE_COLORS.error,
    emissiveIntensity: 0.5,
    roughness: 0.2,
    metalness: 0.1,
  }), [type]);

  return (
    <group ref={groupRef} position={position.toArray()}>
      <mesh
        ref={iconRef}
        geometry={iconGeometry}
        material={iconMaterial}
        castShadow
      />
      <Text
        position={[0, -size * 0.8, 0]}
        fontSize={size * 0.4}
        color={'#F8FAFC'}
        anchorX="center"
        anchorY="middle"
      >
        {TYPE_ICONS[type] || TYPE_ICONS.error}
      </Text>
      <mesh
        geometry={new RingGeometry(size * 0.8, size * 1.2, 16)}
        material={new MeshStandardMaterial({
          color: TYPE_COLORS[type] || TYPE_COLORS.error,
          emissive: TYPE_COLORS[type] || TYPE_COLORS.error,
          emissiveIntensity: 0.4,
          transparent: true,
          opacity: 0.3,
          side: 2,
        })}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -size * 0.1, 0]}
      />
      <Text
        position={[0, -size * 1.5, 0]}
        fontSize={size * 0.25}
        color={TYPE_COLORS[type] || TYPE_COLORS.error}
        anchorX="center"
        anchorY="middle"
      >
        {message}
      </Text>
    </group>
  );
};

export default ErrorIndicator3D;

