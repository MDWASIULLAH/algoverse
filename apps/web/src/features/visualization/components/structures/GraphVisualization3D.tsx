import React, { useMemo, useEffect, useRef } from 'react';
import { Group, Vector3, BoxGeometry, MeshStandardMaterial, Mesh, Color, SphereGeometry } from 'three';
import { GraphNode3D } from '../primitives/GraphNode3D';
import { GraphEdge3D } from '../primitives/GraphEdge3D';
import { PointerArrow3D } from '../primitives/PointerArrow3D';
import { useVisualizationStore } from '../../stores/visualizationStore';
import { DataStructureState, Highlight, Pointer } from '../../types/visualization';

interface GraphNodeData {
  id: string;
  value: unknown;
  position?: Vector3;
}

interface GraphEdgeData {
  from: string;
  to: string;
  weight?: number;
  directed?: boolean;
}

interface GraphVisualization3DProps {
  structureId: string;
  nodeSize?: number;
  layout?: 'force' | 'circular' | 'grid';
  showWeights?: boolean;
  onNodeClick?: (id: string, value: unknown) => void;
  onEdgeClick?: (from: string, to: string, weight: number) => void;
}

export const GraphVisualization3D: React.FC<GraphVisualization3DProps> = ({
  structureId,
  nodeSize = 0.6,
  layout = 'force',
  showWeights = true,
  onNodeClick,
  onEdgeClick,
}) => {
  const structures = useVisualizationStore(s => s.recognizedStructures);
  const structure = structures.get(structureId) as DataStructureState | undefined;
  const graphData = structure?.data as { nodes: [string, GraphNodeData][]; edges: [string, GraphEdgeData][] } | undefined;
  const highlights = structure?.highlights || [];
  const pointers = structure?.pointers || [];

  const groupRef = useRef<Group>(null);

  const nodes = useMemo(() => {
    if (!graphData) return new Map<string, GraphNodeData>();
    return new Map(graphData.nodes);
  }, [graphData]);

  const edges = useMemo(() => {
    if (!graphData) return new Map<string, GraphEdgeData>();
    return new Map(graphData.edges);
  }, [graphData]);

  const positionedNodes = useMemo(() => {
    const positions = new Map<string, Vector3>();
    const nodeArray = Array.from(nodes.entries());

    if (layout === 'circular') {
      nodeArray.forEach(([id, node], i) => {
        const angle = (i / nodeArray.length) * Math.PI * 2;
        const radius = Math.max(3, nodeArray.length * 0.5);
        if (node.position) {
          positions.set(id, node.position);
        } else {
          positions.set(id, new Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0));
        }
      });
    } else if (layout === 'grid') {
      const cols = Math.ceil(Math.sqrt(nodeArray.length));
      nodeArray.forEach(([id, node], i) => {
        const row = Math.floor(i / cols);
        const col = i % cols;
        if (node.position) {
          positions.set(id, node.position);
        } else {
          positions.set(id, new Vector3(col * 3 - cols * 1.5, -row * 3, 0));
        }
      });
    } else {
      nodeArray.forEach(([id, node]) => {
        if (node.position) {
          positions.set(id, node.position);
        } else {
          positions.set(id, new Vector3((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10));
        }
      });
    }

    return positions;
  }, [nodes, layout]);

  const activeHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'active' || h.type === 'visiting' || h.type === 'visited' || h.type === 'path');
  }, [highlights]);

  const errorHighlights = useMemo(() => {
    return highlights.filter(h => h.type === 'error');
  }, [highlights]);

  const traversalPointers = useMemo(() => {
    return pointers.filter(p => p.animated);
  }, [pointers]);

  const handleNodeClick = (id: string) => {
    const node = nodes.get(id);
    if (onNodeClick && node) {
      onNodeClick(id, node.value);
    }
  };

  const handleEdgeClick = (from: string, to: string) => {
    const edgeKey = `${from}-${to}`;
    const reverseKey = `${to}-${from}`;
    const edge = edges.get(edgeKey) || edges.get(reverseKey);
    if (onEdgeClick && edge) {
      onEdgeClick(from, to, edge.weight ?? 1);
    }
  };

  return (
    <Group ref={groupRef}>
      {Array.from(edges.entries()).map(([edgeKey, edge]) => {
        const fromPos = positionedNodes.get(edge.from);
        const toPos = positionedNodes.get(edge.to);
        if (!fromPos || !toPos) return null;

        return (
          <GraphEdge3D
            key={edgeKey}
            from={fromPos}
            to={toPos}
            weight={edge.weight}
            directed={edge.directed}
            highlight={activeHighlights.some(h => h.target === edge.from || h.target === edge.to)}
            color='#64748B'
            animated={true}
            dashLength={0.2}
            gapLength={0.1}
          />
        );
      })}

      {Array.from(nodes.entries()).map(([nodeId, node]) => {
        const position = positionedNodes.get(nodeId);
        if (!position) return null;

        let state: 'unvisited' | 'visiting' | 'visited' | 'path' | 'start' | 'end' | 'error' = 'unvisited';
        if (activeHighlights.some(h => h.target === nodeId)) {
          const highlight = activeHighlights.find(h => h.target === nodeId);
          if (highlight?.type === 'visiting') state = 'visiting';
          else if (highlight?.type === 'visited') state = 'visited';
          else if (highlight?.type === 'path') state = 'path';
          else state = 'active';
        }

        return (
          <GraphNode3D
            key={nodeId}
            id={nodeId}
            label={node.value}
            size={nodeSize}
            state={state}
            animated={true}
            onClick={handleNodeClick}
            showLabel={true}
          />
        );
      })}

      {traversalPointers.map((pointer, i) => {
        const fromPos = positionedNodes.get(pointer.from as string);
        const toPos = positionedNodes.get(pointer.to as string);
        if (!fromPos || !toPos) return null;

        return (
          <PointerArrow3D
            key={i}
            from={fromPos}
            to={toPos}
            color="#22C55E"
            animated={pointer.animated}
            headSize={0.15}
          />
        );
      })}

      {errorHighlights.map((error, i) => {
        const position = positionedNodes.get(error.target as string);
        if (!position) return null;
        return (
          <mesh
            key={i}
            geometry={new SphereGeometry(nodeSize * 1.5, 16, 16)}
            material={new MeshStandardMaterial({ color: '#EF4444', emissive: '#EF4444', emissiveIntensity: 0.5, transparent: true, opacity: 0.5 })}
            position={position.toArray()}
          />
        );
      })}
    </Group>
  );
};

export default GraphVisualization3D;

