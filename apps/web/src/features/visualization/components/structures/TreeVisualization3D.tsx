import React, { useMemo, useEffect, useRef } from 'react';
import { Group, Vector3, BoxGeometry, MeshStandardMaterial, Mesh, Color } from 'three';
import { TreeNode3D } from '../primitives/TreeNode3D';
import { PointerArrow3D } from '../primitives/PointerArrow3D';
import { useVisualizationStore } from '../../stores/visualizationStore';
import { DataStructureState, Highlight, Pointer } from '../../types/visualization';

interface TreeNodeData {
  id: string;
  value: unknown;
  left: string | null;
  right: string | null;
  parent: string | null;
  x?: number;
  y?: number;
}

interface TreeVisualization3DProps {
  structureId: string;
  nodeSize?: number;
  horizontalSpacing?: number;
  verticalSpacing?: number;
  treeType?: 'binary' | 'bst' | 'avl' | 'heap';
  showValues?: boolean;
  onNodeClick?: (id: string, value: unknown) => void;
}

export const TreeVisualization3D: React.FC<TreeVisualization3DProps> = ({
  structureId,
  nodeSize = 0.7,
  horizontalSpacing = 2.5,
  verticalSpacing = 2,
  treeType = 'binary',
  showValues = true,
  onNodeClick,
}) => {
  const structures = useVisualizationStore(s => s.recognizedStructures);
  const structure = structures.get(structureId) as DataStructureState | undefined;
  const rawNodes = (structure?.data as TreeNodeData[]) || [];
  const highlights = structure?.highlights || [];
  const pointers = structure?.pointers || [];

  const groupRef = useRef<Group>(null);

  const nodeMap = useMemo(() => {
    const map = new Map<string, TreeNodeData>();
    rawNodes.forEach(node => map.set(node.id, node));
    return map;
  }, [rawNodes]);

  const rootId = structure?.metadata.root as string | undefined;

  const positionedNodes = useMemo(() => {
    if (!rootId || !nodeMap.has(rootId)) return new Map<string, Vector3>();

    const positions = new Map<string, Vector3>();
    const visited = new Set<string>();

    const layout = (nodeId: string, x: number, y: number, depth: number) => {
      if (visited.has(nodeId)) return;
      visited.add(nodeId);

      const node = nodeMap.get(nodeId);
      if (!node) return;

      node.x = x;
      node.y = -y * verticalSpacing;
      positions.set(nodeId, new Vector3(x * horizontalSpacing, -y * verticalSpacing, 0));

      let childX = x;
      if (node.left && nodeMap.has(node.left)) {
        childX = x - Math.pow(2, 3 - depth);
        layout(node.left, childX, y + 1, depth + 1);
      }
      if (node.right && nodeMap.has(node.right)) {
        childX = x + Math.pow(2, 3 - depth);
        layout(node.right, childX, y + 1, depth + 1);
      }
    };

    layout(rootId, 0, 0, 0);
    return positions;
  }, [rootId, nodeMap, horizontalSpacing, verticalSpacing]);

  const activeHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'active' || h.type === 'search' || h.type === 'path' || h.type === 'insert' || h.type === 'rotate');
  }, [highlights]);

  const deleteHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'delete');
  }, [highlights]);

  const errorHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'error');
  }, [highlights]);

  const edgePointers = useMemo(() => {
    return pointers.filter(p => p.type === 'child' || p.type === 'left' || p.type === 'right');
  }, [pointers]);

  const handleNodeClick = (id: string) => {
    const node = nodeMap.get(id);
    if (onNodeClick && node) {
      onNodeClick(id, node.value);
    }
  };

  return (
    <Group ref={groupRef}>
      {edgePointers.map((pointer, i) => {
        const fromPos = positionedNodes.get(pointer.from as string);
        const toPos = positionedNodes.get(pointer.to as string);
        if (!fromPos || !toPos) return null;

        return (
          <PointerArrow3D
            key={i}
            from={fromPos.clone().add(new Vector3(0, -nodeSize / 2, 0))}
            to={toPos.clone().add(new Vector3(0, nodeSize / 2, 0))}
            color={pointer.type === 'left' ? '#F59E0B' : pointer.type === 'right' ? '#7C3AED' : '#06B6D4'}
            animated={pointer.animated}
            label={pointer.type}
            headSize={0.1}
          />
        );
      })}

      {Array.from(positionedNodes.entries()).map(([nodeId, position]) => {
        const node = nodeMap.get(nodeId);
        if (!node) return null;

        const isRoot = nodeId === rootId;
        const hasLeft = !!node.left;
        const hasRight = !!node.right;

        return (
          <Group key={nodeId} position={position.toArray()}>
            <TreeNode3D
              value={node.value}
              id={nodeId}
              size={nodeSize}
              hasLeft={hasLeft}
              hasRight={hasRight}
              highlight={
                activeHighlights.some(h => h.target === nodeId) ? 'active' :
                deleteHighlights.some(h => h.target === nodeId) ? 'delete' :
                errorHighlights.some(h => h.target === nodeId) ? 'error' : 'none'
              }
              animated={true}
              onClick={handleNodeClick}
              showValue={showValues}
            />

            {isRoot && (
              <Text
                position={[0, nodeSize + 0.5, 0]}
                fontSize={nodeSize * 0.3}
                color={'#06B6D4'}
                anchorX="center"
              >
                ROOT
              </Text>
            )}
          </Group>
        );
      })}

      {errorHighlights.map((error, i) => (
        <mesh
          key={i}
          geometry={new BoxGeometry(nodeSize, nodeSize, nodeSize)}
          material={new MeshStandardMaterial({ color: '#EF4444', emissive: '#EF4444', emissiveIntensity: 0.5, transparent: true, opacity: 0.5 })}
          position={positionedNodes.get(error.target as string)?.toArray() ?? [0, 0, 0]}
        />
      ))}
    </Group>
  );
};

export default TreeVisualization3D;

