import React, { useMemo, useEffect, useRef } from 'react';
import { Group, Vector3, BoxGeometry, MeshStandardMaterial, Mesh } from 'three';
import { TreeNode3D } from '../primitives/TreeNode3D';
import { PointerArrow3D } from '../primitives/PointerArrow3D';
import { useVisualizationStore } from '../../stores/visualizationStore';
import { DataStructureState, Highlight, Pointer } from '../../types/visualization';

interface LinkedListVisualization3DProps {
  structureId: string;
  nodeSize?: number;
  spacing?: number;
  doublyLinked?: boolean;
  showHeadTail?: boolean;
  onNodeClick?: (id: string, value: unknown) => void;
}

interface ListNode {
  id: string;
  value: unknown;
  next: string | null;
  prev: string | null;
}

export const LinkedListVisualization3D: React.FC<LinkedListVisualization3DProps> = ({
  structureId,
  nodeSize = 0.8,
  spacing = 2,
  doublyLinked = false,
  showHeadTail = true,
  onNodeClick,
}) => {
  const structures = useVisualizationStore(s => s.recognizedStructures);
  const structure = structures.get(structureId) as DataStructureState | undefined;
  const nodes = (structure?.data as ListNode[]) || [];
  const highlights = structure?.highlights || [];
  const pointers = structure?.pointers || [];

  const groupRef = useRef<Group>(null);

  useEffect(() => {
    if (groupRef.current && nodes.length > 0) {
      const totalWidth = (nodes.length - 1) * spacing;
      groupRef.current.position.x = -totalWidth / 2;
    }
  }, [nodes.length, spacing]);

  const nodeMap = useMemo(() => {
    const map = new Map<string, ListNode>();
    nodes.forEach(node => map.set(node.id, node));
    return map;
  }, [nodes]);

  const headId = structure?.metadata.head as string | undefined;
  const tailId = structure?.metadata.tail as string | undefined;

  const activeHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'active' || h.type === 'insert' || h.type === 'search');
  }, [highlights]);

  const deleteHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'delete');
  }, [highlights]);

  const errorHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'error');
  }, [highlights]);

  const nextPointers = useMemo(() => {
    return pointers.filter(p => p.type === 'next');
  }, [pointers]);

  const prevPointers = useMemo(() => {
    return pointers.filter(p => p.type === 'prev');
  }, [pointers]);

  const handleNodeClick = (id: string) => {
    const node = nodeMap.get(id);
    if (onNodeClick && node) {
      onNodeClick(id, node.value);
    }
  };

  const getNodePosition = (index: number) => {
    return new Vector3(index * spacing, 0, 0);
  };

  return (
    <Group ref={groupRef}>
      {nodes.map((node, index) => {
        const position = getNodePosition(index);
        const isHead = node.id === headId;
        const isTail = node.id === tailId;
        const hasNext = !!node.next;
        const hasPrev = doublyLinked && !!node.prev;

        return (
          <Group key={node.id} position={position.toArray()}>
            <TreeNode3D
              value={node.value}
              id={node.id}
              size={nodeSize}
              hasLeft={hasPrev}
              hasRight={hasNext}
              highlight={
                activeHighlights.some(h => h.target === node.id) ? 'active' :
                deleteHighlights.some(h => h.target === node.id) ? 'delete' :
                errorHighlights.some(h => h.target === node.id) ? 'error' : 'none'
              }
              animated={true}
              onClick={handleNodeClick}
            />

            {showHeadTail && isHead && (
              <Text
                position={[0, nodeSize + 0.5, 0]}
                fontSize={nodeSize * 0.3}
                color={'#06B6D4'}
                anchorX="center"
              >
                HEAD
              </Text>
            )}

            {showHeadTail && isTail && (
              <Text
                position={[0, -nodeSize - 0.5, 0]}
                fontSize={nodeSize * 0.3}
                color={'#F59E0B'}
                anchorX="center"
              >
                TAIL
              </Text>
            )}
          </Group>
        );
      })}

      {nextPointers.map((pointer, i) => {
        const fromNode = nodeMap.get(pointer.from as string);
        const toNode = nodeMap.get(pointer.to as string);
        if (!fromNode || !toNode) return null;
        const fromIndex = nodes.findIndex(n => n.id === fromNode.id);
        const toIndex = nodes.findIndex(n => n.id === toNode.id);
        if (fromIndex === -1 || toIndex === -1) return null;

        return (
          <PointerArrow3D
            key={i}
            from={getNodePosition(fromIndex).clone().add(new Vector3(nodeSize / 2 + 0.1, 0, 0))}
            to={getNodePosition(toIndex).clone().add(new Vector3(-nodeSize / 2 - 0.1, 0, 0))}
            color="#06B6D4"
            animated={pointer.animated}
            label="next"
            headSize={0.15}
          />
        );
      })}

      {doublyLinked && prevPointers.map((pointer, i) => {
        const fromNode = nodeMap.get(pointer.from as string);
        const toNode = nodeMap.get(pointer.to as string);
        if (!fromNode || !toNode) return null;
        const fromIndex = nodes.findIndex(n => n.id === fromNode.id);
        const toIndex = nodes.findIndex(n => n.id === toNode.id);
        if (fromIndex === -1 || toIndex === -1) return null;

        return (
          <PointerArrow3D
            key={i}
            from={getNodePosition(fromIndex).clone().add(new Vector3(-nodeSize / 2 - 0.1, 0, 0))}
            to={getNodePosition(toIndex).clone().add(new Vector3(nodeSize / 2 + 0.1, 0, 0))}
            color="#7C3AED"
            animated={pointer.animated}
            label="prev"
            headSize={0.15}
          />
        );
      })}

      {errorHighlights.map((error, i) => (
        <mesh
          key={i}
          geometry={new BoxGeometry(nodeSize, nodeSize, nodeSize)}
          material={new MeshStandardMaterial({ color: '#EF4444', emissive: '#EF4444', emissiveIntensity: 0.5, transparent: true, opacity: 0.5 })}
          position={getNodePosition(nodes.findIndex(n => n.id === error.target)).toArray()}
        />
      ))}
    </Group>
  );
};

export default LinkedListVisualization3D;

