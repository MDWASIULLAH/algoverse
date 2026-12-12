import React, { useRef, useEffect, useMemo } from 'react';
import { BoxGeometry, MeshStandardMaterial, Mesh, Group, Vector3, Color } from 'three';
import { Text } from '@react-three/drei';

interface QueueBlock3DProps {
  value: string | number;
  index: number;
  size?: number;
  spacing?: number;
  highlight?: 'none' | 'active' | 'enqueue' | 'dequeue' | 'front' | 'rear' | 'error';
  animated?: boolean;
  onClick?: (index: number) => void;
}

const HIGHLIGHT_COLORS: Record<string, string> = {
  none: '#334155',
  active: '#06B6D4',
  enqueue: '#22C55E',
  dequeue: '#F59E0B',
  front: '#7C3AED',
  rear: '#7C3AED',
  error: '#EF4444',
};

const HIGHLIGHT_EMISSIVE: Record<string, string> = {
  none: '#000000',
  active: '#06B6D4',
  enqueue: '#22C55E',
  dequeue: '#F59E0B',
  front: '#7C3AED',
  rear: '#7C3AED',
  error: '#EF4444',
};

export const QueueBlock3D: React.FC<QueueBlock3DProps> = ({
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
    <group ref={groupRef} position={position.toArray()} onClick={handleClick}>
      <mesh
        ref={meshRef}
        geometry={new BoxGeometry(size, size, size)}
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
      <Text
        position={[0, 0, size / 2 + 0.02]}
        fontSize={size * 0.4}
        color={'#F8FAFC'}
        anchorX="center"
        anchorY="middle"
      >
        {String(value)}
      </Text>
    </group>
  );
};

export default QueueBlock3D;

