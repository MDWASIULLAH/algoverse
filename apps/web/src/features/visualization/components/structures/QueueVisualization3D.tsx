import React, { useMemo, useEffect, useRef } from 'react';
import { Group, Vector3 } from 'three';
import { QueueBlock3D } from '../primitives/QueueBlock3D';
import { PointerArrow3D } from '../primitives/PointerArrow3D';
import { ErrorIndicator3D } from '../primitives/ErrorIndicator3D';
import { useVisualizationStore } from '../../stores/visualizationStore';
import { DataStructureState, Highlight, Pointer } from '../../types/visualization';

interface QueueVisualization3DProps {
  structureId: string;
  blockSize?: number;
  spacing?: number;
  capacity?: number;
  circular?: boolean;
  showCapacity?: boolean;
  onBlockClick?: (index: number, value: unknown) => void;
}

export const QueueVisualization3D: React.FC<QueueVisualization3DProps> = ({
  structureId,
  blockSize = 1,
  spacing = 0.1,
  capacity = 10,
  circular = false,
  showCapacity = true,
  onBlockClick,
}) => {
  const structures = useVisualizationStore(s => s.recognizedStructures);
  const structure = structures.get(structureId) as DataStructureState | undefined;
  const data = (structure?.data as unknown[]) || [];
  const highlights = structure?.highlights || [];
  const pointers = structure?.pointers || [];

  const groupRef = useRef<Group>(null);

  useEffect(() => {
    if (groupRef.current) {
      const totalWidth = Math.max(data.length, capacity) * (blockSize + spacing) - spacing;
      groupRef.current.position.x = -totalWidth / 2 + blockSize / 2;
    }
  }, [data.length, capacity, blockSize, spacing]);

  const activeHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'active' || h.type === 'enqueue');
  }, [highlights]);

  const dequeueHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'dequeue');
  }, [highlights]);

  const errorHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'error');
  }, [highlights]);

  const frontPointer = useMemo(() => {
    return pointers.find(p => p.from === 'front' || p.id.includes('front'));
  }, [pointers]);

  const rearPointer = useMemo(() => {
    return pointers.find(p => p.from === 'rear' || p.id.includes('rear'));
  }, [pointers]);

  const handleBlockClick = (index: number) => {
    if (onBlockClick && index >= 0 && index < data.length) {
      onBlockClick(index, data[index]);
    }
  };

  return (
    <Group ref={groupRef}>
      {showCapacity && Array.from({ length: capacity }).map((_, i) => (
        <mesh
          key={i}
          geometry={new BoxGeometry(blockSize, blockSize, blockSize)}
          material={{ color: '#1E293B', transparent: true, opacity: 0.2, wireframe: true }}
          position={[i * (blockSize + spacing), 0, 0]}
        />
      ))}

      {data.map((value, index) => (
        <QueueBlock3D
          key={index}
          value={value}
          index={index}
          size={blockSize}
          spacing={spacing}
          highlight={
            activeHighlights.some(h => h.target === index) ? 'active' :
            dequeueHighlights.some(h => h.target === index) ? 'dequeue' :
            errorHighlights.some(h => h.target === index) ? 'error' : 'none'
          }
          animated={true}
          onClick={handleBlockClick}
        />
      ))}

      {frontPointer && data.length > 0 && (
        <PointerArrow3D
          from={new Vector3(-blockSize * 1.5, blockSize / 2, 0)}
          to={new Vector3(-blockSize * 0.3, blockSize / 2, 0)}
          color="#06B6D4"
          animated={true}
          label="front"
          headSize={0.2}
        />
      )}

      {rearPointer && data.length > 0 && (
        <PointerArrow3D
          from={new Vector3((data.length - 1) * (blockSize + spacing) + blockSize * 1.5, blockSize / 2, 0)}
          to={new Vector3((data.length - 1) * (blockSize + spacing) + blockSize * 0.3, blockSize / 2, 0)}
          color="#7C3AED"
          animated={true}
          label="rear"
          headSize={0.2}
        />
      )}

      {circular && (
        <mesh
          geometry={new RingGeometry(capacity * (blockSize + spacing) / 2, capacity * (blockSize + spacing) / 2 + 0.2, 32)}
          material={{ color: '#64748B', transparent: true, opacity: 0.3, side: 2 }}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[(capacity - 1) * (blockSize + spacing) / 2, -0.5, 0]}
        />
      )}

      {errorHighlights.map((error, i) => (
        <ErrorIndicator3D
          key={i}
          message={error.target === 'overflow' ? 'Queue Overflow' : 'Queue Underflow'}
          type="error"
          position={new Vector3(data.length * (blockSize + spacing) / 2, blockSize * 1.5, 0)}
          size={blockSize}
          animated={true}
        />
      ))}
    </Group>
  );
};

export default QueueVisualization3D;

