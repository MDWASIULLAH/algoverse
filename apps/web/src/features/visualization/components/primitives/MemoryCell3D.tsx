import React, { useRef, useEffect, useMemo } from 'react';
import { BoxGeometry, MeshStandardMaterial, Mesh, Group, Vector3, Color, PlaneGeometry } from 'three';
import { Text } from '@react-three/drei';

interface MemoryCell3DProps {
  address: string;
  value: string | number;
  type?: string;
  size?: number;
  state?: 'free' | 'allocated' | 'referenced' | 'freed' | 'error';
  animated?: boolean;
  onClick?: (address: string) => void;
  showAddress?: boolean;
  showType?: boolean;
}

const STATE_COLORS: Record<string, string> = {
  free: '#1E293B',
  allocated: '#334155',
  referenced: '#06B6D4',
  freed: '#EF4444',
  error: '#EF4444',
};

const STATE_EMISSIVE: Record<string, string> = {
  free: '#000000',
  allocated: '#000000',
  referenced: '#06B6D4',
  freed: '#EF4444',
  error: '#EF4444',
};

export const MemoryCell3D: React.FC<MemoryCell3DProps> = ({
  address,
  value,
  type,
  size = 1,
  state = 'allocated',
  animated = true,
  onClick,
  showAddress = true,
  showType = true,
}) => {
  const meshRef = useRef<Mesh>(null);
  const groupRef = useRef<Group>(null);

  useEffect(() => {
    if (!meshRef.current || !animated) return;
    const mesh = meshRef.current;
    const targetColor = STATE_COLORS[state] || STATE_COLORS.allocated;
    const targetEmissive = STATE_EMISSIVE[state] || STATE_EMISSIVE.allocated;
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
  }, [state, animated]);

  const handleClick = () => {
    if (onClick) onClick(address);
  };

  return (
    <group ref={groupRef} onClick={handleClick}>
      <mesh
        ref={meshRef}
        geometry={new BoxGeometry(size, size * 0.8, size * 0.5)}
        material={new MeshStandardMaterial({
          color: STATE_COLORS[state] || STATE_COLORS.allocated,
          emissive: STATE_EMISSIVE[state] || STATE_EMISSIVE.allocated,
          emissiveIntensity: state === 'referenced' ? 0.4 : 0,
          roughness: 0.4,
          metalness: 0.2,
        })}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={new PlaneGeometry(size * 0.9, size * 0.7)}
        material={new MeshStandardMaterial({ color: '#0F172A', roughness: 0.8 })}
        position={[0, 0, size * 0.26]}
      />
      {showAddress && (
        <Text
          position={[-size * 0.4, size * 0.25, size * 0.27]}
          fontSize={size * 0.2}
          color={'#64748B'}
          anchorX="left"
          anchorY="middle"
        >
          {address}
        </Text>
      )}
      <Text
        position={[0, 0, size * 0.27]}
        fontSize={size * 0.3}
        color={'#F8FAFC'}
        anchorX="center"
        anchorY="middle"
      >
        {String(value)}
      </Text>
      {showType && type && (
        <Text
          position={[size * 0.4, -size * 0.25, size * 0.27]}
          fontSize={size * 0.15}
          color={'#7C3AED'}
          anchorX="right"
          anchorY="middle"
        >
          {type}
        </Text>
      )}
    </group>
  );
};

export default MemoryCell3D;

