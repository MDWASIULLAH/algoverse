import React, { useRef, useEffect, useMemo } from 'react';
import { SphereGeometry, BoxGeometry, MeshStandardMaterial, Mesh, Group, Vector3, Color, CylinderGeometry } from 'three';
import { Text } from '@react-three/drei';

interface TreeNode3DProps {
  value: string | number;
  id: string;
  size?: number;
  hasLeft?: boolean;
  hasRight?: boolean;
  highlight?: 'none' | 'active' | 'search' | 'path' | 'insert' | 'delete' | 'rotate' | 'error';
  animated?: boolean;
  onClick?: (id: string) => void;
  showValue?: boolean;
}

const HIGHLIGHT_COLORS: Record<string, string> = {
  none: '#334155',
  active: '#06B6D4',
  search: '#7C3AED',
  path: '#22C55E',
  insert: '#22C55E',
  delete: '#EF4444',
  rotate: '#F59E0B',
  error: '#EF4444',
};

const HIGHLIGHT_EMISSIVE: Record<string, string> = {
  none: '#000000',
  active: '#06B6D4',
  search: '#7C3AED',
  path: '#22C55E',
  insert: '#22C55E',
  delete: '#EF4444',
  rotate: '#F59E0B',
  error: '#EF4444',
};

export const TreeNode3D: React.FC<TreeNode3DProps> = ({
  value,
  id,
  size = 0.8,
  hasLeft = false,
  hasRight = false,
  highlight = 'none',
  animated = true,
  onClick,
  showValue = true,
}) => {
  const sphereRef = useRef<Mesh>(null);
  const groupRef = useRef<Group>(null);

  useEffect(() => {
    if (!sphereRef.current || !animated) return;
    const mesh = sphereRef.current;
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
    if (onClick) onClick(id);
  };

  const leftIndicator = hasLeft ? (
    <mesh
      geometry={new BoxGeometry(size * 0.3, size * 0.1, size * 0.1)}
      material={new MeshStandardMaterial({ color: '#64748B', roughness: 0.5 })}
      position={[-size * 0.7, 0, 0]}
      castShadow
    />
  ) : null;

  const rightIndicator = hasRight ? (
    <mesh
      geometry={new BoxGeometry(size * 0.3, size * 0.1, size * 0.1)}
      material={new MeshStandardMaterial({ color: '#64748B', roughness: 0.5 })}
      position={[size * 0.7, 0, 0]}
      castShadow
    />
  ) : null;

  return (
    <group ref={groupRef} onClick={handleClick}>
      <mesh
        ref={sphereRef}
        geometry={new SphereGeometry(size / 2, 16, 16)}
        material={new MeshStandardMaterial({
          color: HIGHLIGHT_COLORS[highlight] || HIGHLIGHT_COLORS.none,
          emissive: HIGHLIGHT_EMISSIVE[highlight] || HIGHLIGHT_EMISSIVE.none,
          emissiveIntensity: highlight !== 'none' ? 0.4 : 0,
          roughness: 0.2,
          metalness: 0.1,
        })}
        castShadow
        receiveShadow
      />
      {showValue && (
        <Text
          position={[0, 0, size / 2 + 0.02]}
          fontSize={size * 0.5}
          color={'#F8FAFC'}
          anchorX="center"
          anchorY="middle"
        >
          {String(value)}
        </Text>
      )}
      {leftIndicator}
      {rightIndicator}
    </group>
  );
};

export default TreeNode3D;

