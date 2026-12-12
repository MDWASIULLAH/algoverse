import { useCallback, useMemo } from 'react';
import { useVisualizationStore } from '../stores/visualizationStore';
import { DataStructureState, DataStructureType, Highlight, Pointer } from '../types/visualization';

export interface UseDataStructureReturn {
  structures: Map<string, DataStructureState>;
  selectedStructure: DataStructureState | null;
  selectedStructureId: string | null;
  getStructure: (id: string) => DataStructureState | undefined;
  getStructuresByType: (type: DataStructureType) => DataStructureState[];
  addHighlight: (structureId: string, highlight: Highlight) => void;
  removeHighlight: (structureId: string, highlightId: string) => void;
  clearHighlights: (structureId: string) => void;
  addPointer: (structureId: string, pointer: Pointer) => void;
  removePointer: (structureId: string, pointerId: string) => void;
  clearPointers: (structureId: string) => void;
  updateStructureData: (structureId: string, data: unknown) => void;
  selectStructure: (id: string | null) => void;
}

export function useDataStructure(): UseDataStructureReturn {
  const structures = useVisualizationStore(s => s.recognizedStructures);
  const selectedStructureId = useVisualizationStore(s => s.selectedStructureId);
  const selectedStructure = useVisualizationStore(s => s.selectedStructure);

  const getStructure = useCallback((id: string) => {
    return structures.get(id);
  }, [structures]);

  const getStructuresByType = useCallback((type: DataStructureType) => {
    const result: DataStructureState[] = [];
    for (const structure of structures.values()) {
      if (structure.type === type) {
        result.push(structure);
      }
    }
    return result;
  }, [structures]);

  const addHighlight = useCallback((structureId: string, highlight: Highlight) => {
    const structure = structures.get(structureId);
    if (structure) {
      structure.highlights.push(highlight);
      useVisualizationStore.getState().addRecognizedStructure(structureId, structure);
    }
  }, [structures]);

  const removeHighlight = useCallback((structureId: string, highlightId: string) => {
    const structure = structures.get(structureId);
    if (structure) {
      structure.highlights = structure.highlights.filter(h => h.id !== highlightId);
      useVisualizationStore.getState().addRecognizedStructure(structureId, structure);
    }
  }, [structures]);

  const clearHighlights = useCallback((structureId: string) => {
    const structure = structures.get(structureId);
    if (structure) {
      structure.highlights = [];
      useVisualizationStore.getState().addRecognizedStructure(structureId, structure);
    }
  }, [structures]);

  const addPointer = useCallback((structureId: string, pointer: Pointer) => {
    const structure = structures.get(structureId);
    if (structure) {
      structure.pointers.push(pointer);
      useVisualizationStore.getState().addRecognizedStructure(structureId, structure);
    }
  }, [structures]);

  const removePointer = useCallback((structureId: string, pointerId: string) => {
    const structure = structures.get(structureId);
    if (structure) {
      structure.pointers = structure.pointers.filter(p => p.id !== pointerId);
      useVisualizationStore.getState().addRecognizedStructure(structureId, structure);
    }
  }, [structures]);

  const clearPointers = useCallback((structureId: string) => {
    const structure = structures.get(structureId);
    if (structure) {
      structure.pointers = [];
      useVisualizationStore.getState().addRecognizedStructure(structureId, structure);
    }
  }, [structures]);

  const updateStructureData = useCallback((structureId: string, data: unknown) => {
    const structure = structures.get(structureId);
    if (structure) {
      structure.data = data;
      useVisualizationStore.getState().addRecognizedStructure(structureId, structure);
    }
  }, [structures]);

  const selectStructure = useCallback((id: string | null) => {
    useVisualizationStore.getState().setSelectedStructure(id);
  }, []);

  return {
    structures,
    selectedStructure,
    selectedStructureId,
    getStructure,
    getStructuresByType,
    addHighlight,
    removeHighlight,
    clearHighlights,
    addPointer,
    removePointer,
    clearPointers,
    updateStructureData,
    selectStructure,
  };
}

