import React, { useRef, useEffect, useMemo } from 'react';
import { BufferGeometry, Float32BufferAttribute, LineBasicMaterial, LineDashedMaterial, Line, Vector3, Color, CatmullRomCurve3 } from 'three';

interface GraphEdge3DProps {
  from: Vector3;
  to: Vector3;
  weight?: number;
  directed?: boolean;
  highlight?: boolean;
  color?: string;
  animated?: boolean;
  dashLength?: number;
  gapLength?: number;
}

export const GraphEdge3D: React.FC<GraphEdge3DProps> = ({
  from,
  to,
  weight,
  directed = false,
  highlight = false,
  color = '#64748B',
  animated = true,
  dashLength = 0.3,
  gapLength = 0.15,
}) => {
  const lineRef = useRef<Line>(null);
  const curveRef = useRef<CatmullRomCurve3 | null>(null);

  const points = useMemo(() => {
    const midX = (from.x + to.x) / 2;
    const midY = (from.y + to.y) / 2 + 0.5;
    const midZ = (from.z + to.z) / 2;
    return [
      new Vector3(from.x, from.y, from.z),
      new Vector3(midX, midY, midZ),
      new Vector3(to.x, to.y, to.z),
    ];
  }, [from, to]);

  useEffect(() => {
    curveRef.current = new CatmullRomCurve3(points);
    if (!lineRef.current) return;

    const geometry = lineRef.current.geometry as BufferGeometry;
    const curvePoints = curveRef.current.getPoints(20);
    const positions = new Float32Array(curvePoints.length * 3);
    curvePoints.forEach((p, i) => {
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
    });
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.attributes.position.needsUpdate = true;
    geometry.computeBoundingSphere();

    const material = lineRef.current.material as LineBasicMaterial | LineDashedMaterial;
    material.color.set(highlight ? '#06B6D4' : color);
    material.opacity = highlight ? 1 : 0.6;
    if (material instanceof LineDashedMaterial) {
      material.dashSize = dashLength;
      material.gapSize = gapLength;
    }
  }, [from, to, points, highlight, color, dashLength, gapLength]);

  const geometry = useMemo(() => {
    const curve = new CatmullRomCurve3(points);
    const curvePoints = curve.getPoints(20);
    const positions = new Float32Array(curvePoints.length * 3);
    curvePoints.forEach((p, i) => {
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
    });
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3));
    return geo;
  }, [points]);

  const material = useMemo(() => {
    if (directed) {
      return new LineDashedMaterial({
        color: highlight ? '#06B6D4' : color,
        transparent: true,
        opacity: highlight ? 1 : 0.6,
        dashSize: dashLength,
        gapSize: gapLength,
        linewidth: highlight ? 3 : 2,
      });
    }
    return new LineBasicMaterial({
      color: highlight ? '#06B6D4' : color,
      transparent: true,
      opacity: highlight ? 1 : 0.6,
      linewidth: highlight ? 3 : 2,
    });
  }, [directed, highlight, color, dashLength, gapLength]);

  return (
    <line
      ref={lineRef}
      geometry={geometry}
      material={material}
      computeLineDistances={directed}
    />
  );
};

export default GraphEdge3D;

