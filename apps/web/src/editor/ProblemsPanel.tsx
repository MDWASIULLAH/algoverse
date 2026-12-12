import { useState, useMemo, useCallback } from "react";
import { Filter, X, AlertTriangle, Info, CheckCircle, Search, ChevronDown, ChevronUp } from "lucide-react";
import { clsx } from "clsx";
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

interface ProblemsPanelProps {
  diagnostics: Diagnostic[];
  onDiagnosticClick: (diagnostic: Diagnostic) => void;
  onFilterChange: (filter: DiagnosticFilter) => void;
  filter: DiagnosticFilter;
  activeFilePath?: string;
}

interface DiagnosticFilter {
  severity: ("error" | "warning" | "info" | "hint")[];
  source?: string;
  filePath?: string;
  searchQuery: string;
}

const SEVERITY_ICONS = {
  error: AlertTriangle,
  warning: AlertTriangle,
  info: Info,
  hint: Info,
};

const SEVERITY_COLORS = {
  error: "text-error-icon",
  warning: "text-warning-icon",
  info: "text-info-icon",
  hint: "text-text-tertiary",
};

const SEVERITY_BADGES = {
  error: "badge-error",
  warning: "badge-warning",
  info: "badge-info",
  hint: "badge-neutral",
};

export function ProblemsPanel({
  diagnostics,
  onDiagnosticClick,
  onFilterChange,
  filter,
  activeFilePath,
}: ProblemsPanelProps) {
  const [sortBy, setSortBy] = useState<"severity" | "file" | "line" | "message">("severity");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  const filteredDiagnostics = useMemo(() => {
    let result = diagnostics;

    if (filter.severity.length > 0) {
      result = result.filter((d) => filter.severity.includes(d.severity));
    }

    if (filter.source) {
      result = result.filter((d) => d.source === filter.source);
    }

    if (filter.filePath) {
      result = result.filter((d) => d.filePath === filter.filePath);
    }

    if (filter.searchQuery) {
      const query = filter.searchQuery.toLowerCase();
      result = result.filter(
        (d) =>
          d.message.toLowerCase().includes(query) ||
          d.fileName.toLowerCase().includes(query) ||
          d.code?.toLowerCase().includes(query)
      );
    }

    result.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case "severity":
          comparison = getSeverityOrder(a.severity) - getSeverityOrder(b.severity);
          break;
        case "file":
          comparison = a.fileName.localeCompare(b.fileName);
          break;
        case "line":
          comparison = a.line - b.line;
          break;
        case "message":
          comparison = a.message.localeCompare(b.message);
          break;
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

    return result;
  }, [diagnostics, filter, sortBy, sortOrder]);

  const groupedDiagnostics = useMemo(() => {
    const groups: Record<string, Diagnostic[]> = {};
    filteredDiagnostics.forEach((d) => {
      const key = d.filePath + ":" + d.line;
      if (!groups[key]) groups[key] = [];
      groups[key].push(d);
    });
    return groups;
  }, [filteredDiagnostics]);

  const errorCount = diagnostics.filter((d) => d.severity === "error").length;
  const warningCount = diagnostics.filter((d) => d.severity === "warning").length;
  const infoCount = diagnostics.filter((d) => d.severity === "info").length;
  const hintCount = diagnostics.filter((d) => d.severity === "hint").length;

  const toggleSeverity = (severity: "error" | "warning" | "info" | "hint") => {
    const newSeverity = filter.severity.includes(severity)
      ? filter.severity.filter((s) => s !== severity)
      : [...filter.severity, severity];
    onFilterChange({ ...filter, severity: newSeverity });
  };

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSort = (newSortBy: typeof sortBy) => {
    if (newSortBy === sortBy) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(newSortBy);
      setSortOrder("asc");
    }
  };

  return (
    <div className="problems-panel flex flex-col h-full bg-bg-primary">
      <div className="problems-header flex items-center justify-between px-3 py-2 border-b border-editor-border">
        <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
          Problems
          {diagnostics.length > 0 && (
            <span className={clsx("badge", "badge-neutral")}>{diagnostics.length}</span>
          )}
        </h3>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => toggleSeverity("error")} className={clsx("p-1.5 rounded transition-colors", filter.severity.includes("error") ? "text-error-icon bg-error-bg/10" : "text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary")} aria-label={"Errors (" + errorCount + ")"} aria-pressed={filter.severity.includes("error")}>
            <AlertTriangle className="w-4 h-4" />
            <span className="sr-only">Errors</span>
          </button>
          <button type="button" onClick={() => toggleSeverity("warning")} className={clsx("p-1.5 rounded transition-colors", filter.severity.includes("warning") ? "text-warning-icon bg-warning-bg/10" : "text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary")} aria-label={"Warnings (" + warningCount + ")"} aria-pressed={filter.severity.includes("warning")}>
            <AlertTriangle className="w-4 h-4" />
            <span className="sr-only">Warnings</span>
          </button>
          <button type="button" onClick={() => toggleSeverity("info")} className={clsx("p-1.5 rounded transition-colors", filter.severity.includes("info") ? "text-info-icon bg-info-bg/10" : "text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary")} aria-label={"Info (" + infoCount + ")"} aria-pressed={filter.severity.includes("info")}>
            <Info className="w-4 h-4" />
            <span className="sr-only">Info</span>
          </button>
          <button type="button" onClick={() => toggleSeverity("hint")} className={clsx("p-1.5 rounded transition-colors", filter.severity.includes("hint") ? "text-text-secondary bg-bg-tertiary" : "text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary")} aria-label={"Hints (" + hintCount + ")"} aria-pressed={filter.severity.includes("hint")}>
            <Info className="w-4 h-4" />
            <span className="sr-only">Hints</span>
          </button>
        </div>
      </div>

      <div className="problems-search px-3 py-2 border-b border-editor-border">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
          <input type="text" value={filter.searchQuery} onChange={(e) => onFilterChange({ ...filter, searchQuery: e.target.value })} placeholder="Filter problems..." className="input w-full pl-8 pr-2 py-1.5 text-sm" />
        </div>
      </div>

      <div className="problems-toolbar flex items-center justify-between px-3 py-1.5 border-b border-editor-border text-xs text-text-tertiary">
        <div className="flex items-center gap-2">
          <select value={sortBy} onChange={(e) => handleSort(e.target.value as typeof sortBy)} className="input py-1 px-2 text-xs bg-transparent">
            <option value="severity">Severity</option>
            <option value="file">File</option>
            <option value="line">Line</option>
            <option value="message">Message</option>
          </select>
          <button type="button" onClick={() => setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))} className="p-1 rounded hover:bg-bg-tertiary" aria-label={sortOrder === "asc" ? "Sort descending" : "Sort ascending"}>
            {sortOrder === "asc" ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
        <span>{filteredDiagnostics.length} of {diagnostics.length} problems</span>
      </div>

      <div className="problems-list flex-1 overflow-y-auto scrollbar-thin">
        {filteredDiagnostics.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-text-tertiary p-8">
            <CheckCircle className="w-12 h-12 mb-3 opacity-50" />
            <p className="text-sm">No problems found</p>
            {filter.searchQuery && <p className="text-xs mt-1">Try clearing the filter</p>}
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {Object.entries(groupedDiagnostics).map(([key, group]) => {
              const first = group[0];
              const isExpanded = expandedGroups[key];
              return (
                <div key={key} className="problem-group">
                  <button type="button" onClick={() => toggleGroup(key)} className="w-full flex items-center gap-2 px-2 py-1.5 text-sm text-text-secondary hover:text-text-primary hover:bg-bg-tertiary rounded transition-colors" aria-expanded={isExpanded}>
                    {isExpanded ? <ChevronDown className="w-4 h-4 flex-shrink-0" /> : <ChevronRight className="w-4 h-4 flex-shrink-0" />}
                    <span className={clsx("font-medium truncate flex-1", activeFilePath === first.filePath && "text-brand-primary")}>{first.fileName}</span>
                    <span className="text-xs text-text-tertiary font-mono">{first.line}:{first.column}</span>
                    {group.map((d) => (
                      <span key={d.id} className={clsx("badge px-1.5 py-0.5", SEVERITY_BADGES[d.severity])}>{d.severity.charAt(0).toUpperCase()}</span>
                    ))}
                  </button>

                  {isExpanded && (
                    <div className="ml-6 space-y-1 border-l border-border-primary/50 pl-2">
                      {group.map((diag) => (
                        <button key={diag.id} type="button" onClick={() => onDiagnosticClick(diag)} className={clsx("w-full flex items-start gap-2 px-2 py-1.5 text-sm text-left rounded transition-colors", activeFilePath === diag.filePath ? "bg-brand-primary-light/50" : "hover:bg-bg-tertiary")}>
                          {(() => {
                            const SeverityIcon = SEVERITY_ICONS[diag.severity];
                            return <SeverityIcon className={clsx("w-4 h-4 flex-shrink-0 mt-0.5", SEVERITY_COLORS[diag.severity])} />;
                          })()}
                          <div className="flex-1 min-w-0">
                            <p className="truncate font-medium">{diag.message}</p>
                            <div className="flex items-center gap-2 text-xs text-text-tertiary mt-0.5">
                              <span className="font-mono">{diag.line}:{diag.column}</span>
                              {diag.code && <span className="font-mono bg-bg-tertiary px-1 rounded">{diag.code}</span>}
                              <span>{diag.source}</span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function getSeverityOrder(severity: string): number {
  switch (severity) {
    case "error": return 0;
    case "warning": return 1;
    case "info": return 2;
    case "hint": return 3;
    default: return 4;
  }
}

