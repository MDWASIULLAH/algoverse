import { useState, useCallback, useMemo } from "react";
import { useEditorStore } from "@stores/editorStore";
import * as monaco from "monaco-editor";
import * as traceSchema from "@algoverse/trace-schema";

interface Diagnostic {
  id: string;
  filePath: string;
  fileName: string;
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
  severity: "error" | "warning" | "info" | "hint";
  message: string;
  code?: string;
  source: string;
  tags?: string[];
}

interface DiagnosticSource {
  id: string;
  name: string;
  getDiagnostics: (filePath: string) => Promise<Diagnostic[]>;
}

interface UseDiagnosticsReturn {
  diagnostics: Diagnostic[];
  filteredDiagnostics: Diagnostic[];
  filter: DiagnosticFilter;
  setFilter: (filter: Partial<DiagnosticFilter>) => void;
  addSource: (source: DiagnosticSource) => void;
  removeSource: (sourceId: string) => void;
  refresh: (filePath?: string) => Promise<void>;
  clear: (filePath?: string) => void;
  getDiagnosticsForFile: (filePath: string) => Diagnostic[];
  getDiagnosticsForLine: (filePath: string, line: number) => Diagnostic[];
}

interface DiagnosticFilter {
  severity: ("error" | "warning" | "info" | "hint")[];
  source?: string;
  filePath?: string;
  searchQuery: string;
}

const defaultFilter: DiagnosticFilter = {
  severity: ["error", "warning", "info", "hint"],
  searchQuery: "",
};

export function useDiagnostics(): UseDiagnosticsReturn {
  const [diagnostics, setDiagnostics] = useState<Diagnostic[]>([]);
  const [filter, setFilterState] = useState<DiagnosticFilter>(defaultFilter);
  const [sources, setSources] = useState<DiagnosticSource[]>([]);
  const { openFiles } = useEditorStore();

  const setFilter = useCallback((newFilter: Partial<DiagnosticFilter>) => {
    setFilterState((prev) => ({ ...prev, ...newFilter }));
  }, []);

  const addSource = useCallback((source: DiagnosticSource) => {
    setSources((prev) => [...prev, source]);
  }, []);

  const removeSource = useCallback((sourceId: string) => {
    setSources((prev) => prev.filter((s) => s.id !== sourceId));
  }, []);

  const refresh = useCallback(async (filePath?: string) => {
    const filesToCheck = filePath ? [filePath] : openFiles.map((f) => f.path);
    const allDiagnostics: Diagnostic[] = [];

    for (const source of sources) {
      for (const file of filesToCheck) {
        try {
          const sourceDiagnostics = await source.getDiagnostics(file);
          allDiagnostics.push(...sourceDiagnostics);
        } catch (err) {
          console.error(`Diagnostic source ${source.name} failed:`, err);
        }
      }
    }

    setDiagnostics(allDiagnostics);
  }, [sources, openFiles]);

  const clear = useCallback((filePath?: string) => {
    if (filePath) {
      setDiagnostics((prev) => prev.filter((d) => d.filePath !== filePath));
    } else {
      setDiagnostics([]);
    }
  }, []);

  const filteredDiagnostics = useMemo(() => {
    return diagnostics.filter((d) => {
      if (!filter.severity.includes(d.severity)) return false;
      if (filter.source && d.source !== filter.source) return false;
      if (filter.filePath && d.filePath !== filter.filePath) return false;
      if (filter.searchQuery) {
        const query = filter.searchQuery.toLowerCase();
        if (!d.message.toLowerCase().includes(query) &&
            !d.fileName.toLowerCase().includes(query) &&
            !d.code?.toLowerCase().includes(query)) return false;
      }
      return true;
    });
  }, [diagnostics, filter]);

  const getDiagnosticsForFile = useCallback((filePath: string) => {
    return filteredDiagnostics.filter((d) => d.filePath === filePath);
  }, [filteredDiagnostics]);

  const getDiagnosticsForLine = useCallback((filePath: string, line: number) => {
    return filteredDiagnostics.filter((d) => d.filePath === filePath && d.line === line);
  }, [filteredDiagnostics]);

  const convertMonacoMarkers = useCallback((filePath: string, fileName: string, markers: monaco.editor.IMarkerData[]): Diagnostic[] => {
    return markers.map((marker, index) => ({
      id: `${filePath}:${marker.startLineNumber}:${index}`,
      filePath,
      fileName,
      line: marker.startLineNumber,
      column: marker.startColumn,
      endLine: marker.endLineNumber,
      endColumn: marker.endColumn,
      severity: marker.severity === monaco.MarkerSeverity.Error ? "error" :
                marker.severity === monaco.MarkerSeverity.Warning ? "warning" :
                marker.severity === monaco.MarkerSeverity.Info ? "info" : "hint",
      message: marker.message,
      code: marker.code?.toString(),
      source: "monaco",
      tags: marker.tags ? Array.from(marker.tags) : undefined,
    }));
  }, []);

  return {
    diagnostics,
    filteredDiagnostics,
    filter,
    setFilter,
    addSource,
    removeSource,
    refresh,
    clear,
    getDiagnosticsForFile,
    getDiagnosticsForLine,
    convertMonacoMarkers,
  };
}

import { useState, useMemo } from "react";