import React, { useMemo, useEffect, useRef } from 'react';
import { Group, Vector3 } from 'three';
import { StackBlock3D } from '../primitives/StackBlock3D';
import { PointerArrow3D } from '../primitives/PointerArrow3D';
import { ErrorIndicator3D } from '../primitives/ErrorIndicator3D';
import { useVisualizationStore } from '../../stores/visualizationStore';
import { DataStructureState, Highlight, Pointer } from '../../types/visualization';

interface StackVisualization3DProps {
  structureId: string;
  blockSize?: number;
  capacity?: number;
  showCapacity?: boolean;
  onBlockClick?: (index: number, value: unknown) => void;
}

export const StackVisualization3D: React.FC<StackVisualization3DProps> = ({
  structureId,
  blockSize = 1,
  capacity = 10,
  showCapacity = true,
  onBlockClick,
}) => {
  const structures = useVisualizationStore(s => s.recognizedStructures);
  const structure = structures.get(structureId) as DataStructureState | undefined;
  const data = (structure?.data as unknown[]) || [];
  const highlights = structure?.highlights || [];
  const pointers = structure?.pointers || [];

  const groupRef = useRef<Group>(null);

  const activeHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'active' || h.type === 'push' || h.type === 'peek');
  }, [highlights]);

  const popHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'pop');
  }, [highlights]);

  const errorHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'error');
  }, [highlights]);

  const topPointer = useMemo(() => {
    return pointers.find(p => p.from === 'top' || p.id.includes('top'));
  }, [pointers]);

  const handleBlockClick = (index: number) => {
    if (onBlockClick && index >= 0 && index < data.length) {
      onBlockClick(index, data[index]);
    }
  };

  return (
    <Group ref={groupRef} position={[0, -data.length * (blockSize + 0.1) / 2, 0]}>
      {showCapacity && Array.from({ length: capacity }).map((_, i) => (
        <mesh
          key={i}
          geometry={new BoxGeometry(blockSize, blockSize, blockSize)}
          material={{ color: '#1E293B', transparent: true, opacity: 0.2, wireframe: true }}
          position={[0, i * (blockSize + 0.1), 0]}
        />
      ))}

      {data.map((value, index) => (
        <StackBlock3D
          key={index}
          value={value}
          index={index}
          size={blockSize}
          highlight={
            activeHighlights.some(h => h.target === index) ? 'active' :
            popHighlights.some(h => h.target === index) ? 'pop' :
            errorHighlights.some(h => h.target === index) ? 'error' : 'none'
          }
          animated={true}
          onClick={handleBlockClick}
        />
      ))}

      {topPointer && data.length > 0 && (
        <PointerArrow3D
          from={new Vector3(blockSize * 1.5, (data.length - 1) * (blockSize + 0.1), 0)}
          to={new Vector3(blockSize * 0.6, (data.length - 1) * (blockSize + 0.1), 0)}
          color="#06B6D4"
          animated={true}
          label="top"
          headSize={0.2}
        />
      )}

      {errorHighlights.map((error, i) => (
        <ErrorIndicator3D
          key={i}
          message={error.target === 'overflow' ? 'Stack Overflow' : 'Stack Underflow'}
          type="error"
          position={new Vector3(0, data.length * (blockSize + 0.1), 0)}
          size={blockSize}
          animated={true}
        />
      ))}
    </Group>
  );
};

export default StackVisualization3D;

