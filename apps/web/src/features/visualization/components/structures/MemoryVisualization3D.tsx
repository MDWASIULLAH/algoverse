import React, { useMemo, useEffect, useRef } from 'react';
import { Group, Vector3 } from 'three';
import { MemoryCell3D } from '../primitives/MemoryCell3D';
import { PointerArrow3D } from '../primitives/PointerArrow3D';
import { ErrorIndicator3D } from '../primitives/ErrorIndicator3D';
import { useVisualizationStore } from '../../stores/visualizationStore';
import { DataStructureState, Highlight, Pointer } from '../../types/visualization';

interface MemoryBlockData {
  address: string;
  value: unknown;
  type: string;
  size: number;
  referenced: boolean;
}

interface MemoryVisualization3DProps {
  structureId: string;
  cellSize?: number;
  spacing?: number;
  showAddresses?: boolean;
  showTypes?: boolean;
  layout?: 'linear' | 'grid';
  onCellClick?: (address: string, block: MemoryBlockData) => void;
}

export const MemoryVisualization3D: React.FC<MemoryVisualization3DProps> = ({
  structureId,
  cellSize = 1,
  spacing = 0.1,
  showAddresses = true,
  showTypes = true,
  layout = 'linear',
  onCellClick,
}) => {
  const structures = useVisualizationStore(s => s.recognizedStructures);
  const structure = structures.get(structureId) as DataStructureState | undefined;
  const blocks = (structure?.data as MemoryBlockData[]) || [];
  const highlights = structure?.highlights || [];
  const pointers = structure?.pointers || [];

  const groupRef = useRef<Group>(null);

  useEffect(() => {
    if (groupRef.current && layout === 'linear') {
      const totalWidth = blocks.length * (cellSize + spacing) - spacing;
      groupRef.current.position.x = -totalWidth / 2 + cellSize / 2;
    }
  }, [blocks.length, cellSize, spacing, layout]);

  const activeHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'active' || h.type === 'allocated' || h.type === 'referenced');
  }, [highlights]);

  const freedHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'freed' || h.type === 'error');
  }, [highlights]);

  const referencePointers = useMemo(() => {
    return pointers.filter(p => p.type === 'reference');
  }, [pointers]);

  const handleCellClick = (address: string) => {
    const block = blocks.find(b => b.address === address);
    if (onCellClick && block) {
      onCellClick(address, block);
    }
  };

  return (
    <Group ref={groupRef}>
      {layout === 'linear' ? (
        blocks.map((block, index) => (
          <MemoryCell3D
            key={block.address}
            address={block.address}
            value={block.value}
            type={block.type}
            size={cellSize}
            state={block.referenced ? 'referenced' : 'allocated'}
            animated={true}
            onClick={handleCellClick}
            showAddress={showAddresses}
            showType={showTypes}
          />
        ))
      ) : (
        blocks.map((block, index) => {
          const cols = Math.ceil(Math.sqrt(blocks.length));
          const row = Math.floor(index / cols);
          const col = index % cols;
          return (
            <Group key={block.address} position={[col * (cellSize + spacing), -row * (cellSize + spacing), 0]}>
              <MemoryCell3D
                address={block.address}
                value={block.value}
                type={block.type}
                size={cellSize}
                state={block.referenced ? 'referenced' : 'allocated'}
                animated={true}
                onClick={handleCellClick}
                showAddress={showAddresses}
                showType={showTypes}
              />
            </Group>
          );
        })
      )}

      {referencePointers.map((pointer, i) => {
        const fromBlock = blocks.find(b => b.address === pointer.from);
        const toBlock = blocks.find(b => b.address === pointer.to);
        if (!fromBlock || !toBlock) return null;
        const fromIndex = blocks.findIndex(b => b.address === fromBlock.address);
        const toIndex = blocks.findIndex(b => b.address === toBlock.address);

        let fromPos: Vector3;
        let toPos: Vector3;

        if (layout === 'linear') {
          fromPos = new Vector3(fromIndex * (cellSize + spacing) - (blocks.length - 1) * (cellSize + spacing) / 2 + cellSize / 2, cellSize, 0);
          toPos = new Vector3(toIndex * (cellSize + spacing) - (blocks.length - 1) * (cellSize + spacing) / 2 + cellSize / 2, cellSize, 0);
        } else {
          const cols = Math.ceil(Math.sqrt(blocks.length));
          const fromRow = Math.floor(fromIndex / cols);
          const fromCol = fromIndex % cols;
          const toRow = Math.floor(toIndex / cols);
          const toCol = toIndex % cols;
          fromPos = new Vector3(fromCol * (cellSize + spacing), -fromRow * (cellSize + spacing), cellSize);
          toPos = new Vector3(toCol * (cellSize + spacing), -toRow * (cellSize + spacing), cellSize);
        }

        return (
          <PointerArrow3D
            key={i}
            from={fromPos}
            to={toPos}
            color="#06B6D4"
            animated={pointer.animated}
            label="ref"
            headSize={0.1}
          />
        );
      })}

      {freedHighlights.map((error, i) => {
        const block = blocks.find(b => b.address === error.target);
        if (!block) return null;
        const index = blocks.findIndex(b => b.address === block.address);
        let position: Vector3;
        if (layout === 'linear') {
          position = new Vector3(index * (cellSize + spacing) - (blocks.length - 1) * (cellSize + spacing) / 2 + cellSize / 2, cellSize * 1.5, 0);
        } else {
          const cols = Math.ceil(Math.sqrt(blocks.length));
          const row = Math.floor(index / cols);
          const col = index % cols;
          position = new Vector3(col * (cellSize + spacing), -row * (cellSize + spacing), cellSize * 1.5);
        }
        return (
          <ErrorIndicator3D
            key={i}
            message="Memory Freed"
            type="error"
            position={position}
            size={cellSize}
            animated={true}
          />
        );
      })}
    </Group>
  );
};

export default MemoryVisualization3D;

