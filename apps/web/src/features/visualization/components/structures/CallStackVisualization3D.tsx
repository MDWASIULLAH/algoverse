import React, { useMemo, useEffect, useRef } from 'react';
import { Group, Vector3 } from 'three';
import { CallFrame3D } from '../primitives/CallFrame3D';
import { PointerArrow3D } from '../primitives/PointerArrow3D';
import { ErrorIndicator3D } from '../primitives/ErrorIndicator3D';
import { useVisualizationStore } from '../../stores/visualizationStore';
import { DataStructureState, Highlight, Pointer } from '../../types/visualization';

interface CallFrameData {
  function: string;
  params: Record<string, unknown>;
  returnValue?: unknown;
}

interface CallStackVisualization3DProps {
  structureId: string;
  frameSize?: number;
  maxDepth?: number;
  showParams?: boolean;
  showReturnValue?: boolean;
  onFrameClick?: (depth: number, frame: CallFrameData) => void;
}

export const CallStackVisualization3D: React.FC<CallStackVisualization3DProps> = ({
  structureId,
  frameSize = 1.5,
  maxDepth = 100,
  showParams = true,
  showReturnValue = true,
  onFrameClick,
}) => {
  const structures = useVisualizationStore(s => s.recognizedStructures);
  const structure = structures.get(structureId) as DataStructureState | undefined;
  const frames = (structure?.data as CallFrameData[]) || [];
  const highlights = structure?.highlights || [];
  const pointers = structure?.pointers || [];

  const groupRef = useRef<Group>(null);

  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.position.y = -frames.length * (frameSize + 0.2) / 2;
    }
  }, [frames.length, frameSize]);

  const activeHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'active' || h.type === 'call' || h.type === 'recursive');
  }, [highlights]);

  const returnHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'return' || h.type === 'success');
  }, [highlights]);

  const errorHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'error');
  }, [highlights]);

  const depthPointer = useMemo(() => {
    return pointers.find(p => p.from === 'depth' || p.id.includes('depth'));
  }, [pointers]);

  const handleFrameClick = (depth: number) => {
    const frame = frames[depth];
    if (onFrameClick && frame) {
      onFrameClick(depth, frame);
    }
  };

  return (
    <Group ref={groupRef}>
      {frames.map((frame, depth) => (
        <CallFrame3D
          key={depth}
          functionName={frame.function}
          params={frame.params}
          returnValue={frame.returnValue}
          depth={depth}
          size={frameSize}
          highlight={
            activeHighlights.some(h => h.target === depth) ? 'active' :
            returnHighlights.some(h => h.target === depth) ? 'return' :
            errorHighlights.some(h => h.target === depth) ? 'error' : 'none'
          }
          animated={true}
          onClick={handleFrameClick}
        />
      ))}

      {frames.length >= maxDepth * 0.8 && (
        <ErrorIndicator3D
          message={`Stack depth: ${frames.length}/${maxDepth}`}
          type="warning"
          position={new Vector3(0, frames.length * (frameSize + 0.2), 0)}
          size={frameSize}
          animated={true}
        />
      )}

      {errorHighlights.map((error, i) => (
        <ErrorIndicator3D
          key={i}
          message="Stack Overflow"
          type="error"
          position={new Vector3(0, frames.length * (frameSize + 0.2), 0)}
          size={frameSize}
          animated={true}
        />
      ))}
    </Group>
  );
};

export default CallStackVisualization3D;

