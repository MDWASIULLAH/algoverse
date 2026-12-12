import React, { useMemo } from 'react';
import { GridHelper, AxesHelper, LineBasicMaterial, Line, BufferGeometry, Float32BufferAttribute, Vector3, Color } from 'three';
import { ThemeMode } from '../../types/visualization';

interface SceneGridProps {
  size?: number;
  divisions?: number;
  theme?: ThemeMode;
  showGrid?: boolean;
  showAxes?: boolean;
  showSubGrid?: boolean;
  gridOpacity?: number;
  axisLength?: number;
  majorLineOpacity?: number;
  minorLineOpacity?: number;
}

const DARK_GRID_COLORS = {
  major: new Color('#334155'),
  minor: new Color('#1E293B'),
  axisX: new Color('#EF4444'),
  axisY: new Color('#22C55E'),
  axisZ: new Color('#06B6D4'),
};

const LIGHT_GRID_COLORS = {
  major: new Color('#CBD5E1'),
  minor: new Color('#E2E8F0'),
  axisX: new Color('#DC2626'),
  axisY: new Color('#16A34A'),
  axisZ: new Color('#0891B2'),
};

export const SceneGrid: React.FC<SceneGridProps> = ({
  size = 20,
  divisions = 20,
  theme = 'dark',
  showGrid = true,
  showAxes = true,
  showSubGrid = true,
  gridOpacity = 0.5,
  axisLength = 10,
  majorLineOpacity = 0.8,
  minorLineOpacity = 0.3,
}) => {
  const colors = theme === 'dark' ? DARK_GRID_COLORS : LIGHT_GRID_COLORS;

  const gridHelper = useMemo(() => {
    const helper = new GridHelper(size, divisions, colors.major, colors.minor);
    helper.material.transparent = true;
    helper.material.opacity = gridOpacity;
    return helper;
  }, [size, divisions, theme, gridOpacity]);

  const subGridHelper = useMemo(() => {
    if (!showSubGrid) return null;
    const helper = new GridHelper(size, divisions * 2, colors.minor, colors.minor);
    helper.material.transparent = true;
    helper.material.opacity = gridOpacity * 0.5;
    helper.position.y = -0.01;
    return helper;
  }, [size, divisions, theme, gridOpacity, showSubGrid]);

  const axesHelper = useMemo(() => {
    const helper = new AxesHelper(axisLength);
    helper.material.opacity = 0.8;
    return helper;
  }, [axisLength]);

  const customGrid = useMemo(() => {
    const geometry = new BufferGeometry();
    const vertices: number[] = [];
    const step = size / divisions;
    const halfSize = size / 2;

    for (let i = 0; i <= divisions; i++) {
      const pos = -halfSize + i * step;
      const isMajor = i % 5 === 0;
      const opacity = isMajor ? majorLineOpacity : minorLineOpacity;

      vertices.push(-halfSize, 0, pos, halfSize, 0, pos);
      vertices.push(pos, 0, -halfSize, pos, 0, halfSize);
    }

    geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
    return geometry;
  }, [size, divisions, majorLineOpacity, minorLineOpacity]);

  return (
    <group>
      {showGrid && (
        <>
          <primitive object={gridHelper} />
          {subGridHelper && <primitive object={subGridHelper} />}
        </>
      )}
      {showAxes && <primitive object={axesHelper} />}
    </group>
  );
};

export default SceneGrid;

