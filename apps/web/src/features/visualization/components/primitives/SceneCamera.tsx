import React, { useRef, useEffect, useMemo } from 'react';
import { PerspectiveCamera, Vector3, Quaternion, Euler, Spherical } from 'three';
import { useFrame } from '@react-three/fiber';

interface SceneCameraProps {
  position?: Vector3;
  target?: Vector3;
  fov?: number;
  near?: number;
  far?: number;
  zoom?: number;
  smooth?: boolean;
  smoothSpeed?: number;
  enableDamping?: boolean;
  dampingFactor?: number;
  minDistance?: number;
  maxDistance?: number;
  minPolarAngle?: number;
  maxPolarAngle?: number;
  minAzimuthAngle?: number;
  maxAzimuthAngle?: number;
  onPositionChange?: (position: Vector3) => void;
  onTargetChange?: (target: Vector3) => void;
}

export const SceneCamera: React.FC<SceneCameraProps> = ({
  position = new Vector3(0, 10, 15),
  target = new Vector3(0, 0, 0),
  fov = 50,
  near = 0.1,
  far = 1000,
  zoom = 1,
  smooth = true,
  smoothSpeed = 5,
  enableDamping = true,
  dampingFactor = 0.05,
  minDistance = 2,
  maxDistance = 50,
  minPolarAngle = 0,
  maxPolarAngle = Math.PI,
  minAzimuthAngle = -Infinity,
  maxAzimuthAngle = Infinity,
  onPositionChange,
  onTargetChange,
}) => {
  const cameraRef = useRef<PerspectiveCamera>(null);
  const sphericalRef = useRef<Spherical>(new Spherical());
  const targetRef = useRef<Vector3>(target.clone());
  const currentPositionRef = useRef<Vector3>(position.clone());
  const currentTargetRef = useRef<Vector3>(target.clone());

  useEffect(() => {
    if (!cameraRef.current) return;
    const camera = cameraRef.current;
    camera.fov = fov;
    camera.near = near;
    camera.far = far;
    camera.zoom = zoom;
    camera.updateProjectionMatrix();

    sphericalRef.current.setFromVector3(new Vector3().subVectors(position, target));
  }, [fov, near, far, zoom, position, target]);

  useFrame((state, delta) => {
    if (!cameraRef.current) return;
    const camera = cameraRef.current;

    if (smooth) {
      currentPositionRef.current.lerp(
        new Vector3().addVectors(currentTargetRef.current, new Vector3().setFromSpherical(sphericalRef.current)),
        1 - Math.exp(-smoothSpeed * delta)
      );
      currentTargetRef.current.lerp(targetRef.current, 1 - Math.exp(-smoothSpeed * delta));
    } else {
      currentPositionRef.current.copy(new Vector3().addVectors(targetRef.current, new Vector3().setFromSpherical(sphericalRef.current)));
      currentTargetRef.current.copy(targetRef.current);
    }

    camera.position.copy(currentPositionRef.current);
    camera.lookAt(currentTargetRef.current);

    if (onPositionChange) onPositionChange(currentPositionRef.current.clone());
    if (onTargetChange) onTargetChange(currentTargetRef.current.clone());
  });

  const setPosition = (pos: Vector3) => {
    sphericalRef.current.setFromVector3(new Vector3().subVectors(pos, targetRef.current));
    sphericalRef.current.radius = Math.max(minDistance, Math.min(maxDistance, sphericalRef.current.radius));
    sphericalRef.current.phi = Math.max(minPolarAngle, Math.min(maxPolarAngle, sphericalRef.current.phi));
    sphericalRef.current.theta = Math.max(minAzimuthAngle, Math.min(maxAzimuthAngle, sphericalRef.current.theta));
  };

  const setTarget = (tgt: Vector3) => {
    targetRef.current.copy(tgt);
  };

  const reset = () => {
    sphericalRef.current.set(minDistance * 3, Math.PI / 3, 0);
    targetRef.current.set(0, 0, 0);
  };

  return (
    <PerspectiveCamera
      ref={cameraRef}
      fov={fov}
      near={near}
      far={far}
      zoom={zoom}
      position={position.toArray()}
    />
  );
};

export default SceneCamera;

