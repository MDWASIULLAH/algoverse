import React, { useRef, useEffect, useMemo } from 'react';
import { BoxGeometry, MeshStandardMaterial, Mesh, Group, TextGeometry, FontLoader, Color, Vector3 } from 'three';
import { Text } from '@react-three/drei';
import { ArrayCellProps } from './types';

interface ArrayCell3DProps {
  value: string | number;
  index: number;
  size?: number;
  spacing?: number;
  highlight?: 'none' | 'active' | 'comparison' | 'search' | 'error' | 'success';
  animated?: boolean;
  onClick?: (index: number) => void;
  className?: string;
}

const HIGHLIGHT_COLORS: Record<string, string> = {
  none: '#334155',
  active: '#06B6D4',
  comparison: '#F59E0B',
  search: '#7C3AED',
  error: '#EF4444',
  success: '#10B981',
};

const HIGHLIGHT_EMISSIVE: Record<string, string> = {
  none: '#000000',
  active: '#06B6D4',
  comparison: '#F59E0B',
  search: '#7C3AED',
  error: '#EF4444',
  success: '#10B981',
};

export const ArrayCell3D: React.FC<ArrayCell3DProps> = ({
  value,
  index,
  size = 1,
  spacing = 0.1,
  highlight = 'none',
  animated = true,
  onClick,
}) => {
  const meshRef = useRef<Mesh>(null);
  const groupRef = useRef<Group>(null);
  const position = useMemo(() => new Vector3(index * (size + spacing), 0, 0), [index, size, spacing]);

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
    if (onClick) onClick(index);
  };

  return (
    <group ref={groupRef} position={position.toArray()} onClick={handleClick} onPointerOver={(e) => e.stopPropagation()}>
      <mesh
        ref={meshRef}
        geometry={new BoxGeometry(size, size, size)}
        material={new MeshStandardMaterial({
          color: HIGHLIGHT_COLORS[highlight] || HIGHLIGHT_COLORS.none,
          emissive: HIGHLIGHT_EMISSIVE[highlight] || HIGHLIGHT_EMISSIVE.none,
          emissiveIntensity: highlight !== 'none' ? 0.3 : 0,
          roughness: 0.3,
          metalness: 0.1,
          transparent: highlight !== 'none',
          opacity: highlight !== 'none' ? 0.9 : 1,
        })}
        castShadow
        receiveShadow
      />
      <Text
        position={[0, 0, size / 2 + 0.02]}
        fontSize={size * 0.4}
        color={'#F8FAFC'}
        anchorX="center"
        anchorY="middle"
      >
        {String(value)}
      </Text>
      <Text
        position={[0, -size / 2 - 0.15, 0]}
        fontSize={size * 0.25}
        color={'#64748B'}
        anchorX="center"
        anchorY="middle"
      >
        [{index}]
      </Text>
    </group>
  );
};

export default ArrayCell3D;

