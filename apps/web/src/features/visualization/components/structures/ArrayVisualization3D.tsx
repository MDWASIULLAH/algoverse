import React, { useMemo, useEffect, useRef } from 'react';
import { Group, Vector3, BoxGeometry, MeshStandardMaterial, Mesh, Color } from 'three';
import { ArrayCell3D } from '../primitives/ArrayCell3D';
import { PointerArrow3D } from '../primitives/PointerArrow3D';
import { ComparisonIndicator3D } from '../primitives/ComparisonIndicator3D';
import { ErrorIndicator3D } from '../primitives/ErrorIndicator3D';
import { useVisualizationStore } from '../../stores/visualizationStore';
import { DataStructureState, Highlight, Pointer } from '../../types/visualization';

interface ArrayVisualization3DProps {
  structureId: string;
  cellSize?: number;
  cellSpacing?: number;
  showIndices?: boolean;
  highlightColor?: string;
  comparisonColor?: string;
  onCellClick?: (index: number, value: unknown) => void;
  className?: string;
}

export const ArrayVisualization3D: React.FC<ArrayVisualization3DProps> = ({
  structureId,
  cellSize = 1,
  cellSpacing = 0.1,
  showIndices = true,
  highlightColor = '#06B6D4',
  comparisonColor = '#F59E0B',
  onCellClick,
}) => {
  const structures = useVisualizationStore(s => s.recognizedStructures);
  const structure = structures.get(structureId) as DataStructureState | undefined;
  const data = (structure?.data as unknown[]) || [];
  const highlights = structure?.highlights || [];
  const pointers = structure?.pointers || [];

  const groupRef = useRef<Group>(null);

  useEffect(() => {
    if (groupRef.current) {
      const totalWidth = data.length * (cellSize + cellSpacing) - cellSpacing;
      groupRef.current.position.x = -totalWidth / 2 + cellSize / 2;
    }
  }, [data.length, cellSize, cellSpacing]);

  const activeHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'active' || h.type === 'search' || h.type === 'path');
  }, [highlights]);

  const comparisonHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'comparison');
  }, [highlights]);

  const errorHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'error');
  }, [highlights]);

  const activePointers = useMemo(() => {
    return pointers.filter(p => p.animated);
  }, [pointers]);

  const handleCellClick = (index: number) => {
    if (onCellClick && index >= 0 && index < data.length) {
      onCellClick(index, data[index]);
    }
  };

  return (
    <Group ref={groupRef}>
      {data.map((value, index) => (
        <ArrayCell3D
          key={index}
          value={value}
          index={index}
          size={cellSize}
          spacing={cellSpacing}
          highlight={
            activeHighlights.some(h => h.target === index) ? 'active' :
            comparisonHighlights.some(h => h.target === index) ? 'comparison' :
            errorHighlights.some(h => h.target === index) ? 'error' : 'none'
          }
          animated={true}
          onClick={handleCellClick}
        />
      ))}

      {activePointers.map((pointer, i) => (
        <PointerArrow3D
          key={i}
          from={new Vector3((pointer.from as number) * (cellSize + cellSpacing) - (data.length - 1) * (cellSize + cellSpacing) / 2 + cellSize / 2, cellSize, 0)}
          to={new Vector3((pointer.to as number) * (cellSize + cellSpacing) - (data.length - 1) * (cellSize + cellSpacing) / 2 + cellSize / 2, cellSize, 0)}
          color={pointer.type === 'next' ? highlightColor : comparisonColor}
          animated={pointer.animated}
          label={pointer.type}
        />
      ))}

      {comparisonHighlights.length >= 2 && (
        <ComparisonIndicator3D
          leftValue={data[comparisonHighlights[0].target as number] ?? ''}
          rightValue={data[comparisonHighlights[1].target as number] ?? ''}
          operator={'=='}
          result={data[comparisonHighlights[0].target as number] === data[comparisonHighlights[1].target as number]}
          size={cellSize * 1.5}
          animated={true}
        />
      )}

      {errorHighlights.map((error, i) => (
        <ErrorIndicator3D
          key={i}
          message={`Index ${error.target} out of bounds`}
          type="error"
          position={new Vector3((error.target as number) * (cellSize + cellSpacing) - (data.length - 1) * (cellSize + cellSpacing) / 2 + cellSize / 2, cellSize * 1.5, 0)}
          size={cellSize}
          animated={true}
        />
      ))}
    </Group>
  );
};

export default ArrayVisualization3D;

