import React, { useRef, useEffect, useMemo } from 'react';
import { BoxGeometry, MeshStandardMaterial, Mesh, Group, Vector3, Color, TorusGeometry } from 'three';
import { Text } from '@react-three/drei';

interface VariableBox3DProps {
  name: string;
  value: string | number;
  type?: string;
  size?: number;
  scope?: 'global' | 'local' | 'parameter';
  highlight?: 'none' | 'read' | 'write' | 'shadow' | 'error';
  animated?: boolean;
  onClick?: (name: string) => void;
}

const SCOPE_COLORS: Record<string, string> = {
  global: '#7C3AED',
  local: '#06B6D4',
  parameter: '#F59E0B',
};

const HIGHLIGHT_COLORS: Record<string, string> = {
  none: '#334155',
  read: '#06B6D4',
  write: '#F59E0B',
  shadow: '#7C3AED',
  error: '#EF4444',
};

const HIGHLIGHT_EMISSIVE: Record<string, string> = {
  none: '#000000',
  read: '#06B6D4',
  write: '#F59E0B',
  shadow: '#7C3AED',
  error: '#EF4444',
};

export const VariableBox3D: React.FC<VariableBox3DProps> = ({
  name,
  value,
  type,
  size = 1.2,
  scope = 'local',
  highlight = 'none',
  animated = true,
  onClick,
}) => {
  const meshRef = useRef<Mesh>(null);
  const groupRef = useRef<Group>(null);

  useEffect(() => {
    if (!meshRef.current || !animated) return;
    const mesh = meshRef.current;
    const targetColor = HIGHLIGHT_COLORS[highlight] || HIGHLIGHT_COLORS.none;
    const targetEmissive = HIGHLIGHT_EMISSIVE[highlight] || HIGHLIGHT_EMISSIVE.none;
    const duration = 300;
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
    if (onClick) onClick(name);
  };

  return (
    <group ref={groupRef} onClick={handleClick}>
      <mesh
        ref={meshRef}
        geometry={new BoxGeometry(size, size * 0.6, size * 0.4)}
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
        geometry={new TorusGeometry(size * 0.1, size * 0.02, 8, 16)}
        material={new MeshStandardMaterial({ color: SCOPE_COLORS[scope] || SCOPE_COLORS.local, emissive: SCOPE_COLORS[scope] || SCOPE_COLORS.local, emissiveIntensity: 0.5 })}
        position={[-size * 0.45, 0, size * 0.22]}
        rotation={[0, Math.PI / 2, 0]}
      />
      <Text
        position={[-size * 0.35, size * 0.1, size * 0.22]}
        fontSize={size * 0.18}
        color={'#F8FAFC'}
        anchorX="left"
        anchorY="middle"
      >
        {name}
      </Text>
      <Text
        position={[0, -size * 0.1, size * 0.22]}
        fontSize={size * 0.2}
        color={'#F8FAFC'}
        anchorX="center"
        anchorY="middle"
      >
        {String(value)}
      </Text>
      {type && (
        <Text
          position={[size * 0.35, -size * 0.1, size * 0.22]}
          fontSize={size * 0.12}
          color={'#64748B'}
          anchorX="right"
          anchorY="middle"
        >
          {type}
        </Text>
      )}
    </group>
  );
};

export default VariableBox3D;

