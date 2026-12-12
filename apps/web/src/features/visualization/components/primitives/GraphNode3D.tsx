import React, { useRef, useEffect, useMemo } from 'react';
import { SphereGeometry, MeshStandardMaterial, Mesh, Group, Vector3, Color, RingGeometry } from 'three';
import { Text } from '@react-three/drei';

interface GraphNode3DProps {
  id: string;
  label: string | number;
  size?: number;
  state?: 'unvisited' | 'visiting' | 'visited' | 'path' | 'start' | 'end' | 'error';
  animated?: boolean;
  onClick?: (id: string) => void;
  showLabel?: boolean;
}

const STATE_COLORS: Record<string, string> = {
  unvisited: '#334155',
  visiting: '#F59E0B',
  visited: '#06B6D4',
  path: '#22C55E',
  start: '#7C3AED',
  end: '#EC4899',
  error: '#EF4444',
};

const STATE_EMISSIVE: Record<string, string> = {
  unvisited: '#000000',
  visiting: '#F59E0B',
  visited: '#06B6D4',
  path: '#22C55E',
  start: '#7C3AED',
  end: '#EC4899',
  error: '#EF4444',
};

export const GraphNode3D: React.FC<GraphNode3DProps> = ({
  id,
  label,
  size = 0.6,
  state = 'unvisited',
  animated = true,
  onClick,
  showLabel = true,
}) => {
  const sphereRef = useRef<Mesh>(null);
  const ringRef = useRef<Mesh>(null);
  const groupRef = useRef<Group>(null);

  useEffect(() => {
    if (!sphereRef.current || !animated) return;
    const mesh = sphereRef.current;
    const targetColor = STATE_COLORS[state] || STATE_COLORS.unvisited;
    const targetEmissive = STATE_EMISSIVE[state] || STATE_EMISSIVE.unvisited;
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
      if (ringRef.current) {
        const ringMaterial = ringRef.current.material as MeshStandardMaterial;
        ringMaterial.color.lerpColors(new Color(STATE_COLORS.unvisited), new Color(targetColor), eased);
        ringMaterial.emissive.lerpColors(new Color('#000000'), new Color(targetEmissive), eased);
      }
      if (progress < 1) requestAnimationFrame(animate);
    };
    animate();
  }, [state, animated]);

  const handleClick = () => {
    if (onClick) onClick(id);
  };

  return (
    <group ref={groupRef} onClick={handleClick}>
      <mesh
        ref={sphereRef}
        geometry={new SphereGeometry(size, 16, 16)}
        material={new MeshStandardMaterial({
          color: STATE_COLORS[state] || STATE_COLORS.unvisited,
          emissive: STATE_EMISSIVE[state] || STATE_EMISSIVE.unvisited,
          emissiveIntensity: state !== 'unvisited' ? 0.4 : 0,
          roughness: 0.2,
          metalness: 0.1,
        })}
        castShadow
        receiveShadow
      />
      {state !== 'unvisited' && (
        <mesh
          ref={ringRef}
          geometry={new RingGeometry(size * 1.3, size * 1.5, 32)}
          material={new MeshStandardMaterial({
            color: STATE_COLORS[state] || STATE_COLORS.unvisited,
            emissive: STATE_EMISSIVE[state] || STATE_EMISSIVE.unvisited,
            emissiveIntensity: 0.6,
            transparent: true,
            opacity: 0.5,
            side: 2,
            roughness: 0,
            metalness: 0.5,
          })}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.01, 0]}
        />
      )}
      {showLabel && (
        <Text
          position={[0, size + 0.3, 0]}
          fontSize={size * 0.6}
          color={'#F8FAFC'}
          anchorX="center"
          anchorY="middle"
        >
          {String(label)}
        </Text>
      )}
    </group>
  );
};

export default GraphNode3D;

