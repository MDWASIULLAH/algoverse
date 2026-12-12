import React, { useRef, useEffect, useMemo } from 'react';
import { ConeGeometry, CylinderGeometry, MeshStandardMaterial, Mesh, Group, Vector3, Color, Quaternion, Euler } from 'three';

interface PointerArrow3DProps {
  from: Vector3;
  to: Vector3;
  color?: string;
  animated?: boolean;
  label?: string;
  headSize?: number;
  shaftRadius?: number;
}

export const PointerArrow3D: React.FC<PointerArrow3DProps> = ({
  from,
  to,
  color = '#06B6D4',
  animated = true,
  label,
  headSize = 0.3,
  shaftRadius = 0.05,
}) => {
  const groupRef = useRef<Group>(null);
  const shaftRef = useRef<Mesh>(null);
  const headRef = useRef<Mesh>(null);

  const direction = useMemo(() => new Vector3().subVectors(to, from), [from, to]);
  const distance = useMemo(() => direction.length(), [direction]);
  const midPoint = useMemo(() => new Vector3().addVectors(from, to).multiplyScalar(0.5), [from, to]);

  useEffect(() => {
    if (!shaftRef.current || !headRef.current || !groupRef.current) return;

    const directionNorm = direction.clone().normalize();
    const quaternion = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), directionNorm);
    groupRef.current.setRotationFromQuaternion(quaternion);
    groupRef.current.position.copy(midPoint);

    if (shaftRef.current) {
      shaftRef.current.scale.set(1, Math.max(0.1, distance - headSize), 1);
      shaftRef.current.position.y = (distance - headSize) / 2;
    }

    if (headRef.current) {
      headRef.current.position.y = distance / 2 - headSize / 2;
    }

    const material = shaftRef.current.material as MeshStandardMaterial;
    const headMaterial = headRef.current.material as MeshStandardMaterial;
    material.color.set(color);
    headMaterial.color.set(color);
    material.emissive.set(color);
    headMaterial.emissive.set(color);
    material.emissiveIntensity = animated ? 0.3 : 0;
    headMaterial.emissiveIntensity = animated ? 0.3 : 0;
  }, [from, to, direction, distance, midPoint, color, animated, headSize]);

  const shaftGeometry = useMemo(() => new CylinderGeometry(shaftRadius, shaftRadius, 1, 8), [shaftRadius]);
  const headGeometry = useMemo(() => new ConeGeometry(headSize * 0.5, headSize, 8), [headSize]);

  const shaftMaterial = useMemo(() => new MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: animated ? 0.3 : 0,
    roughness: 0.2,
    metalness: 0.1,
  }), [color, animated]);

  const headMaterial = useMemo(() => new MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: animated ? 0.3 : 0,
    roughness: 0.2,
    metalness: 0.1,
  }), [color, animated]);

  return (
    <group ref={groupRef}>
      <mesh
        ref={shaftRef}
        geometry={shaftGeometry}
        material={shaftMaterial}
        castShadow
      />
      <mesh
        ref={headRef}
        geometry={headGeometry}
        material={headMaterial}
        castShadow
      />
      {label && (
        <group position={[0, distance / 2 + 0.3, 0]}>
          <mesh
            geometry={new CylinderGeometry(0.02, 0.02, 0.3, 4)}
            material={new MeshStandardMaterial({ color: '#64748B' })}
            position={[0, 0.15, 0]}
          />
        </group>
      )}
    </group>
  );
};

export default PointerArrow3D;

