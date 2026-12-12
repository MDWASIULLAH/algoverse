import React, { useMemo, useEffect, useRef } from 'react';
import { Group, Vector3 } from 'three';
import { MatrixCell3D } from '../primitives/MatrixCell3D';
import { PointerArrow3D } from '../primitives/PointerArrow3D';
import { ComparisonIndicator3D } from '../primitives/ComparisonIndicator3D';
import { useVisualizationStore } from '../../stores/visualizationStore';
import { DataStructureState, Highlight, Pointer } from '../../types/visualization';

interface MatrixVisualization3DProps {
  structureId: string;
  cellSize?: number;
  spacing?: number;
  showIndices?: boolean;
  highlightRow?: number;
  highlightCol?: number;
  onCellClick?: (row: number, col: number, value: unknown) => void;
}

export const MatrixVisualization3D: React.FC<MatrixVisualization3DProps> = ({
  structureId,
  cellSize = 0.8,
  spacing = 0.05,
  showIndices = true,
  highlightRow,
  highlightCol,
  onCellClick,
}) => {
  const structures = useVisualizationStore(s => s.recognizedStructures);
  const structure = structures.get(structureId) as DataStructureState | undefined;
  const matrix = (structure?.data as unknown[][]) || [];
  const highlights = structure?.highlights || [];
  const pointers = structure?.pointers || [];

  const groupRef = useRef<Group>(null);

  useEffect(() => {
    if (groupRef.current && matrix.length > 0) {
      const totalWidth = matrix[0].length * (cellSize + spacing) - spacing;
      const totalHeight = matrix.length * (cellSize + spacing) - spacing;
      groupRef.current.position.set(-totalWidth / 2 + cellSize / 2, totalHeight / 2 - cellSize / 2, 0);
    }
  }, [matrix.length, matrix[0]?.length, cellSize, spacing]);

  const activeHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'active' || h.type === 'row' || h.type === 'col' || h.type === 'multiply' || h.type === 'result');
  }, [highlights]);

  const errorHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'error');
  }, [highlights]);

  const operationPointers = useMemo(() => {
    return pointers.filter(p => p.animated);
  }, [pointers]);

  const handleCellClick = (row: number, col: number) => {
    if (onCellClick && row < matrix.length && col < matrix[row].length) {
      onCellClick(row, col, matrix[row][col]);
    }
  };

  return (
    <Group ref={groupRef}>
      {matrix.map((row, rowIndex) =>
        row.map((value, colIndex) => {
          const isHighlightedRow = highlightRow !== undefined && rowIndex === highlightRow;
          const isHighlightedCol = highlightCol !== undefined && colIndex === highlightCol;

          return (
            <MatrixCell3D
              key={`${rowIndex}-${colIndex}`}
              value={value}
              row={rowIndex}
              col={colIndex}
              size={cellSize}
              spacing={spacing}
              highlight={
                activeHighlights.some(h => h.target === `${rowIndex}-${colIndex}`) ? 'active' :
                isHighlightedRow ? 'row' :
                isHighlightedCol ? 'col' :
                errorHighlights.some(h => h.target === `${rowIndex}-${colIndex}`) ? 'error' : 'none'
              }
              animated={true}
              onClick={handleCellClick}
            />
          );
        })
      )}

      {operationPointers.map((pointer, i) => {
        const fromCoords = pointer.from as string;
        const toCoords = pointer.to as string;
        const [fromRow, fromCol] = fromCoords.split('-').map(Number);
        const [toRow, toCol] = toCoords.split('-').map(Number);
        if (isNaN(fromRow) || isNaN(fromCol) || isNaN(toRow) || isNaN(toCol)) return null;

        const totalWidth = matrix[0].length * (cellSize + spacing) - spacing;
        const totalHeight = matrix.length * (cellSize + spacing) - spacing;

        const fromPos = new Vector3(
          fromCol * (cellSize + spacing) - totalWidth / 2 + cellSize / 2,
          totalHeight / 2 - fromRow * (cellSize + spacing) - cellSize / 2,
          cellSize * 0.3
        );
        const toPos = new Vector3(
          toCol * (cellSize + spacing) - totalWidth / 2 + cellSize / 2,
          totalHeight / 2 - toRow * (cellSize + spacing) - cellSize / 2,
          cellSize * 0.3
        );

        return (
          <PointerArrow3D
            key={i}
            from={fromPos}
            to={toPos}
            color="#06B6D4"
            animated={pointer.animated}
            headSize={0.1}
          />
        );
      })}

      {activeHighlights.some(h => h.type === 'multiply') && matrix.length >= 2 && matrix[0].length >= 2 && (
        <ComparisonIndicator3D
          leftValue={matrix[0][0]}
          rightValue={matrix[1][0]}
          operator={'×'}
          result={true}
          size={cellSize * 2}
          animated={true}
        />
      )}
    </Group>
  );
};

export default MatrixVisualization3D;

