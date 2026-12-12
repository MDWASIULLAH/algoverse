import React, { useRef, useEffect, useMemo } from 'react';
import { BoxGeometry, MeshStandardMaterial, Mesh, Group, Vector3, Color, PlaneGeometry, RingGeometry } from 'three';
import { Text } from '@react-three/drei';

interface ComparisonIndicator3DProps {
  leftValue: string | number;
  rightValue: string | number;
  operator: '>' | '<' | '>=' | '<=' | '==' | '!=' | '===' | '!==';
  result: boolean;
  size?: number;
  animated?: boolean;
}

const OPERATOR_COLORS: Record<string, string> = {
  '>': '#F59E0B',
  '<': '#F59E0B',
  '>=': '#F59E0B',
  '<=': '#F59E0B',
  '==': '#06B6D4',
  '!=': '#EF4444',
  '===': '#06B6D4',
  '!==': '#EF4444',
};

const RESULT_COLORS: Record<boolean, string> = {
  true: '#22C55E',
  false: '#EF4444',
};

export const ComparisonIndicator3D: React.FC<ComparisonIndicator3DProps> = ({
  leftValue,
  rightValue,
  operator,
  result,
  size = 2,
  animated = true,
}) => {
  const groupRef = useRef<Group>(null);
  const operatorRef = useRef<Mesh>(null);

  useEffect(() => {
    if (!operatorRef.current || !animated) return;
    const mesh = operatorRef.current;
    const targetColor = RESULT_COLORS[result];
    const duration = 400;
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
  }, [result, animated]);

  const operatorColor = OPERATOR_COLORS[operator] || '#F59E0B';

  return (
    <group ref={groupRef}>
      <mesh
        geometry={new BoxGeometry(size * 0.6, size * 0.5, size * 0.3)}
        material={new MeshStandardMaterial({ color: '#1E293B', roughness: 0.5 })}
        position={[-size * 0.45, 0, 0]}
        castShadow
        receiveShadow
      />
      <Text
        position={[-size * 0.45, 0, size * 0.16]}
        fontSize={size * 0.25}
        color={'#F8FAFC'}
        anchorX="center"
        anchorY="middle"
      >
        {String(leftValue)}
      </Text>

      <mesh
        ref={operatorRef}
        geometry={new PlaneGeometry(size * 0.4, size * 0.4)}
        material={new MeshStandardMaterial({
          color: operatorColor,
          emissive: operatorColor,
          emissiveIntensity: 0.5,
          transparent: true,
          opacity: 0.9,
          side: 2,
        })}
        position={[0, 0, size * 0.16]}
      />
      <Text
        position={[0, 0, size * 0.18]}
        fontSize={size * 0.3}
        color={'#F8FAFC'}
        anchorX="center"
        anchorY="middle"
      >
        {operator}
      </Text>

      <mesh
        geometry={new BoxGeometry(size * 0.6, size * 0.5, size * 0.3)}
        material={new MeshStandardMaterial({ color: '#1E293B', roughness: 0.5 })}
        position={[size * 0.45, 0, 0]}
        castShadow
        receiveShadow
      />
      <Text
        position={[size * 0.45, 0, size * 0.16]}
        fontSize={size * 0.25}
        color={'#F8FAFC'}
        anchorX="center"
        anchorY="middle"
      >
        {String(rightValue)}
      </Text>

      <mesh
        geometry={new RingGeometry(size * 0.15, size * 0.25, 8)}
        material={new MeshStandardMaterial({
          color: RESULT_COLORS[result],
          emissive: RESULT_COLORS[result],
          emissiveIntensity: 0.6,
          transparent: true,
          opacity: 0.9,
          side: 2,
        })}
        position={[size * 0.9, 0, size * 0.16]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
      <Text
        position={[size * 0.9, 0, size * 0.18]}
        fontSize={size * 0.2}
        color={'#F8FAFC'}
        anchorX="center"
        anchorY="middle"
      >
        {result ? '?' : '?'}
      </Text>
    </group>
  );
};

export default ComparisonIndicator3D;

