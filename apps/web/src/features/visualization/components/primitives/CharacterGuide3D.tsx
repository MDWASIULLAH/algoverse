import React, { useRef, useEffect, useMemo } from 'react';
import { SphereGeometry, BoxGeometry, CylinderGeometry, ConeGeometry, MeshStandardMaterial, Mesh, Group, Vector3, Color, Quaternion, Euler } from 'three';

interface CharacterGuide3DProps {
  position?: Vector3;
  scale?: number;
  state?: 'idle' | 'speaking' | 'thinking' | 'pointing' | 'celebrating';
  color?: string;
  animated?: boolean;
  lookAt?: Vector3;
}

const STATE_COLORS: Record<string, string> = {
  idle: '#7C3AED',
  speaking: '#06B6D4',
  thinking: '#F59E0B',
  pointing: '#22C55E',
  celebrating: '#EC4899',
};

export const CharacterGuide3D: React.FC<CharacterGuide3DProps> = ({
  position = new Vector3(0, 0, 0),
  scale = 1,
  state = 'idle',
  color,
  animated = true,
  lookAt,
}) => {
  const groupRef = useRef<Group>(null);
  const headRef = useRef<Mesh>(null);
  const bodyRef = useRef<Mesh>(null);
  const leftArmRef = useRef<Mesh>(null);
  const rightArmRef = useRef<Mesh>(null);
  const leftEyeRef = useRef<Mesh>(null);
  const rightEyeRef = useRef<Mesh>(null);

  const characterColor = color || STATE_COLORS[state] || STATE_COLORS.idle;

  useEffect(() => {
    if (!groupRef.current || !animated) return;
    const group = groupRef.current;
    group.position.lerp(position, 0.1);
    group.scale.setScalar(scale);

    if (lookAt && headRef.current) {
      const direction = new Vector3().subVectors(lookAt, group.position).normalize();
      const quaternion = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction);
      headRef.current.setRotationFromQuaternion(quaternion);
    }

    if (headRef.current) {
      const time = Date.now() * 0.001;
      switch (state) {
        case 'speaking':
          headRef.current.rotation.y = Math.sin(time * 3) * 0.1;
          headRef.current.rotation.x = Math.sin(time * 2) * 0.05;
          break;
        case 'thinking':
          headRef.current.rotation.y = Math.sin(time * 1.5) * 0.15;
          headRef.current.rotation.x = -0.1;
          break;
        case 'pointing':
          if (rightArmRef.current) {
            rightArmRef.current.rotation.x = -Math.PI / 2;
            rightArmRef.current.rotation.z = Math.sin(time * 2) * 0.2;
          }
          break;
        case 'celebrating':
          if (leftArmRef.current) leftArmRef.current.rotation.x = Math.sin(time * 4) * 0.5;
          if (rightArmRef.current) rightArmRef.current.rotation.x = Math.sin(time * 4 + Math.PI) * 0.5;
          group.rotation.y = Math.sin(time * 2) * 0.1;
          break;
        default:
          headRef.current.rotation.y = Math.sin(time * 0.5) * 0.05;
          headRef.current.rotation.x = Math.sin(time * 0.3) * 0.02;
      }
    }
  }, [position, scale, state, lookAt, animated]);

  const headGeometry = useMemo(() => new SphereGeometry(0.4 * scale, 16, 16), [scale]);
  const bodyGeometry = useMemo(() => new CylinderGeometry(0.25 * scale, 0.35 * scale, 0.8 * scale, 8), [scale]);
  const armGeometry = useMemo(() => new CylinderGeometry(0.08 * scale, 0.06 * scale, 0.6 * scale, 8), [scale]);
  const legGeometry = useMemo(() => new CylinderGeometry(0.1 * scale, 0.08 * scale, 0.5 * scale, 8), [scale]);
  const eyeGeometry = useMemo(() => new SphereGeometry(0.06 * scale, 8, 8), [scale]);
  const antennaGeometry = useMemo(() => new CylinderGeometry(0.02 * scale, 0.01 * scale, 0.3 * scale, 8), [scale]);
  const antennaBallGeometry = useMemo(() => new SphereGeometry(0.04 * scale, 8, 8), [scale]);

  const bodyMaterial = useMemo(() => new MeshStandardMaterial({
    color: characterColor,
    emissive: characterColor,
    emissiveIntensity: 0.2,
    roughness: 0.3,
    metalness: 0.2,
  }), [characterColor]);

  const limbMaterial = useMemo(() => new MeshStandardMaterial({
    color: new Color(characterColor).multiplyScalar(0.8),
    roughness: 0.4,
    metalness: 0.1,
  }), [characterColor]);

  const eyeMaterial = useMemo(() => new MeshStandardMaterial({
    color: '#F8FAFC',
    emissive: '#F8FAFC',
    emissiveIntensity: 1,
    roughness: 0,
    metalness: 0,
  }), []);

  const antennaMaterial = useMemo(() => new MeshStandardMaterial({
    color: '#64748B',
    roughness: 0.5,
    metalness: 0.3,
  }), []);

  const antennaBallMaterial = useMemo(() => new MeshStandardMaterial({
    color: characterColor,
    emissive: characterColor,
    emissiveIntensity: 0.5,
    roughness: 0.2,
    metalness: 0.1,
  }), [characterColor]);

  return (
    <group ref={groupRef} position={position.toArray()} scale={scale}>
      <group ref={headRef} position={[0, 0.9 * scale, 0]}>
        <mesh geometry={headGeometry} material={bodyMaterial} castShadow receiveShadow />
        <mesh ref={leftEyeRef} geometry={eyeGeometry} material={eyeMaterial} position={[-0.12 * scale, 0.05 * scale, 0.35 * scale]} castShadow />
        <mesh ref={rightEyeRef} geometry={eyeGeometry} material={eyeMaterial} position={[0.12 * scale, 0.05 * scale, 0.35 * scale]} castShadow />
        <mesh geometry={antennaGeometry} material={antennaMaterial} position={[0, 0.4 * scale, 0]} castShadow />
        <mesh geometry={antennaBallGeometry} material={antennaBallMaterial} position={[0, 0.55 * scale, 0]} castShadow />
      </group>
      <mesh ref={bodyRef} geometry={bodyGeometry} material={bodyMaterial} position={[0, 0.4 * scale, 0]} castShadow receiveShadow />
      <mesh ref={leftArmRef} geometry={armGeometry} material={limbMaterial} position={[-0.45 * scale, 0.6 * scale, 0]} rotation={[0, 0, Math.PI / 4]} castShadow />
      <mesh ref={rightArmRef} geometry={armGeometry} material={limbMaterial} position={[0.45 * scale, 0.6 * scale, 0]} rotation={[0, 0, -Math.PI / 4]} castShadow />
      <mesh geometry={legGeometry} material={limbMaterial} position={[-0.15 * scale, -0.05 * scale, 0]} castShadow />
      <mesh geometry={legGeometry} material={limbMaterial} position={[0.15 * scale, -0.05 * scale, 0]} castShadow />
    </group>
  );
};

export default CharacterGuide3D;

