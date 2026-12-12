import React, { useRef, useEffect, useMemo } from 'react';
import { BoxGeometry, MeshStandardMaterial, Mesh, Group, Vector3, Color, PlaneGeometry } from 'three';
import { Text } from '@react-three/drei';

interface CallFrame3DProps {
  functionName: string;
  params: Record<string, unknown>;
  returnValue?: unknown;
  depth: number;
  size?: number;
  highlight?: 'none' | 'active' | 'call' | 'return' | 'recursive' | 'error';
  animated?: boolean;
  onClick?: (depth: number) => void;
}

const HIGHLIGHT_COLORS: Record<string, string> = {
  none: '#334155',
  active: '#06B6D4',
  call: '#7C3AED',
  return: '#10B981',
  recursive: '#F59E0B',
  error: '#EF4444',
};

const HIGHLIGHT_EMISSIVE: Record<string, string> = {
  none: '#000000',
  active: '#06B6D4',
  call: '#7C3AED',
  return: '#10B981',
  recursive: '#F59E0B',
  error: '#EF4444',
};

export const CallFrame3D: React.FC<CallFrame3DProps> = ({
  functionName,
  params,
  returnValue,
  depth,
  size = 1.5,
  highlight = 'none',
  animated = true,
  onClick,
}) => {
  const meshRef = useRef<Mesh>(null);
  const groupRef = useRef<Group>(null);
  const position = useMemo(() => new Vector3(0, depth * (size + 0.2), 0), [depth, size]);

  useEffect(() => {
    if (!meshRef.current || !animated) return;
    const mesh = meshRef.current;
    const targetColor = HIGHLIGHT_COLORS[highlight] || HIGHLIGHT_COLORS.none;
    const targetEmissive = HIGHLIGHT_EMISSIVE[highlight] || HIGHLIGHT_EMISSIVE.none;
    const duration = 400;
    const startTime = Date.now();
    const startColor = new Color().copy(mesh.material.color);
    const startEmissive = new Color().copy((mesh.material as MeshStandardMaterial).emissive);

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      mesh.material.color.lerpColors(startColor, new Color(targetColor), eased);
      (mesh.material as MeshStandardMaterial).emissive.lerpColors(startEmissive, new Color(targetEmissive), eased);
      if (progress < 1) requestAnimationFrame(animate);
    };
    animate();
  }, [highlight, animated]);

  const handleClick = () => {
    if (onClick) onClick(depth);
  };

  const paramEntries = Object.entries(params);
  const paramText = paramEntries.length > 0
    ? paramEntries.slice(0, 3).map(([k, v]) => `${k}=${JSON.stringify(v)}`).join(', ') + (paramEntries.length > 3 ? '...' : '')
    : '()';

  return (
    <group ref={groupRef} position={position.toArray()} onClick={handleClick}>
      <mesh
        ref={meshRef}
        geometry={new BoxGeometry(size, size * 0.8, size * 0.4)}
        material={new MeshStandardMaterial({
          color: HIGHLIGHT_COLORS[highlight] || HIGHLIGHT_COLORS.none,
          emissive: HIGHLIGHT_EMISSIVE[highlight] || HIGHLIGHT_EMISSIVE.none,
          emissiveIntensity: highlight !== 'none' ? 0.3 : 0,
          roughness: 0.3,
          metalness: 0.1,
        })}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={new PlaneGeometry(size * 0.9, size * 0.7)}
        material={new MeshStandardMaterial({ color: '#0F172A', roughness: 0.8 })}
        position={[0, 0, size * 0.21]}
      />
      <Text
        position={[-size * 0.4, size * 0.2, size * 0.22]}
        fontSize={size * 0.2}
        color={'#F8FAFC'}
        anchorX="left"
        anchorY="middle"
      >
        {functionName}
      </Text>
      <Text
        position={[-size * 0.4, 0, size * 0.22]}
        fontSize={size * 0.15}
        color={'#64748B'}
        anchorX="left"
        anchorY="middle"
      >
        {paramText}
      </Text>
      {returnValue !== undefined && (
        <Text
          position={[size * 0.4, 0, size * 0.22]}
          fontSize={size * 0.15}
          color={'#22C55E'}
          anchorX="right"
          anchorY="middle"
        >
          ? {String(returnValue)}
        </Text>
      )}
      <Text
        position={[size * 0.4, size * 0.2, size * 0.22]}
        fontSize={size * 0.15}
        color={'#7C3AED'}
        anchorX="right"
        anchorY="middle"
      >
        #{depth}
      </Text>
    </group>
  );
};

export default CallFrame3D;

