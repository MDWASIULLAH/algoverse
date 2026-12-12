import { useMemo, useCallback, useState } from "react";
import { Eye, EyeOff, Search, ChevronDown, ChevronRight, Copy, Plus, Minus, Filter, X } from "lucide-react";
import { clsx } from "clsx";
import * as traceSchema from "@algoverse/trace-schema";

interface Variable {
  id: string;
  name: string;
  type: string;
  value: traceSchema.VariableValue;
  scope: "global" | "local" | "closure" | "block";
  isConstant: boolean;
  isPinned: boolean;
  address?: string;
}

interface WatchExpression {
  id: string;
  expression: string;
  value: traceSchema.VariableValue | null;
  error?: string;
}

interface CallFrame {
  id: number;
  function: string;
  location: traceSchema.SourceLocation;
  variables: Variable[];
}

interface VariableInspectorProps {
  variables: Variable[];
  watchExpressions: WatchExpression[];
  callStack: CallFrame[];
  selectedFrame: number;
  onVariablePin: (variableId: string) => void;
  onVariableUnpin: (variableId: string) => void;
  onWatchAdd: (expression: string) => void;
  onWatchRemove: (watchId: string) => void;
  onWatchEdit: (watchId: string, expression: string) => void;
  onFrameSelect: (frameIndex: number) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filterScope: string[];
  onFilterChange: (scopes: string[]) => void;
}

function VariableRow({ variable, onPin, onUnpin, searchQuery }: { variable: Variable; onPin: () => void; onUnpin: () => void; searchQuery: string }) {
  const highlight = (text: string) => {
    if (!searchQuery) return <span>{text}</span>;
    const parts = text.split(new RegExp(`(${searchQuery})`, "gi"));
    return (
      <span>
        {parts.map((part, i) =>
          part.toLowerCase() === searchQuery.toLowerCase() ? (
            <mark key={i} className="bg-warning-bg text-warning-text">{part}</mark>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </span>
    );
  };

  const formatValue = (value: traceSchema.VariableValue) => {
    if (value.value === null) return <span className="text-text-tertiary">null</span>;
    if (value.value === undefined) return <span className="text-text-tertiary">undefined</span>;
    switch (value.type) {
      case "string":
        return <span className="text-success-icon">"{value.value}"</span>;
      case "number":
      case "bigint":
        return <span className="text-info-icon">{value.value}</span>;
      case "boolean":
        return <span className="text-brand-primary">{value.value.toString()}</span>;
      case "array":
        return <span className="text-text-secondary">[{value.length ?? 0}]</span>;
      case "object":
        return <span className="text-text-secondary">{"{...}"}</span>;
      case "function":
        return <span className="text-brand-primary">ƒ {value.typeName ?? "function"}</span>;
      default:
        return <span>{value.display ?? String(value.value)}</span>;
    }
  };

  return (
    <div className="variable-row flex items-center gap-2 px-2 py-1.5 rounded hover:bg-bg-tertiary transition-colors">
      <input type="checkbox" checked={variable.isPinned} onChange={variable.isPinned ? onUnpin : onPin} className="w-4 h-4 accent-brand-primary" />
      <span className="font-mono text-xs font-medium text-text-primary truncate flex-1 min-w-0">{highlight(variable.name)}</span>
      <span className="text-xs text-text-tertiary px-1.5 py-0.5 rounded bg-bg-tertiary font-mono">{variable.type}</span>
      <span className="font-mono text-xs text-text-secondary flex-1 min-w-0 truncate">{formatValue(variable.value)}</span>
      {variable.address && <span className="text-xs text-text-tertiary font-mono">{variable.address}</span>}
      <span className={clsx("badge px-1.5 py-0.5 text-xs", variable.scope === "global" ? "badge-info" : variable.scope === "local" ? "badge-primary" : "badge-neutral")}>{variable.scope}</span>
    </div>
  );
}

function WatchRow({ watch, onRemove, onEdit, searchQuery }: { watch: WatchExpression; onRemove: () => void; onEdit: (expr: string) => void; searchQuery: string }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(watch.expression);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    if (editValue.trim()) {
      onEdit(editValue.trim());
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSave();
    else if (e.key === "Escape") {
      setEditValue(watch.expression);
      setIsEditing(false);
    }
  };

  return (
    <div className="watch-row flex items-center gap-2 px-2 py-1.5 rounded hover:bg-bg-tertiary transition-colors">
      {isEditing ? (
        <>
          <input ref={inputRef} type="text" value={editValue} onChange={(e) => setEditValue(e.target.value)} onBlur={handleSave} onKeyDown={handleKeyDown} className="input flex-1 text-xs py-1 px-2" />
          <button type="button" onClick={handleSave} className="p-1 text-success-icon hover:bg-success-bg/10"><Check className="w-4 h-4" /></button>
          <button type="button" onClick={() => { setEditValue(watch.expression); setIsEditing(false); }} className="p-1 text-text-tertiary hover:bg-bg-tertiary"><X className="w-4 h-4" /></button>
        </>
      ) : (
        <>
          <span className="font-mono text-xs font-medium text-text-primary truncate flex-1 min-w-0">{watch.expression}</span>
          {watch.error ? (
            <span className="text-error-icon text-xs flex-1 min-w-0 truncate">{watch.error}</span>
          ) : (
            <span className="text-text-secondary font-mono text-xs flex-1 min-w-0 truncate">{watch.value?.display ?? "undefined"}</span>
          )}
          <button type="button" onClick={() => setIsEditing(true)} className="p-1 text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary"><Edit className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={onRemove} className="p-1 text-text-tertiary hover:text-error-icon hover:bg-error-bg/10"><Trash2 className="w-3.5 h-3.5" /></button>
        </>
      )}
    </div>
  );
}

function CallStackFrame({ frame, index, isSelected, onSelect }: { frame: CallFrame; index: number; isSelected: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={clsx(
        "call-stack-frame w-full text-left px-2 py-1.5 rounded transition-colors",
        isSelected ? "bg-brand-primary-light/20 text-brand-primary" : "hover:bg-bg-tertiary text-text-primary"
      )}
    >
      <div className="flex items-center gap-2">
        <span className="text-xs text-text-tertiary font-mono">#{index}</span>
        <span className="font-mono text-xs font-medium truncate flex-1">{frame.function}</span>
      </div>
      <div className="text-xs text-text-tertiary font-mono mt-0.5 truncate">{frame.location.file}:{frame.location.line}</div>
    </button>
  );
}

export function VariableInspector({
  variables,
  watchExpressions,
  callStack,
  selectedFrame,
  onVariablePin,
  onVariableUnpin,
  onWatchAdd,
  onWatchRemove,
  onWatchEdit,
  onFrameSelect,
  searchQuery,
  onSearchChange,
  filterScope,
  onFilterChange,
}: VariableInspectorProps) {
  const [activeTab, setActiveTab] = useState<"variables" | "watch" | "callstack">("variables");
  const [showPinnedOnly, setShowPinnedOnly] = useState(false);

  const filteredVariables = useMemo(() => {
    let result = variables;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter((v) => v.name.toLowerCase().includes(query) || v.type.toLowerCase().includes(query));
    }
    if (filterScope.length > 0) {
      result = result.filter((v) => filterScope.includes(v.scope));
    }
    if (showPinnedOnly) {
      result = result.filter((v) => v.isPinned);
    }
    return result.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return a.name.localeCompare(b.name);
    });
  }, [variables, searchQuery, filterScope, showPinnedOnly]);

  const scopes = useMemo(() => [...new Set(variables.map((v) => v.scope))], [variables]);

  return (
    <div className="variable-inspector flex flex-col h-full bg-bg-primary border-l border-editor-border">
      <div className="inspector-tabs flex border-b border-editor-border">
        {["variables", "watch", "callstack"].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab as typeof activeTab)}
            className={clsx(
              "inspector-tab flex-1 py-2 text-xs font-medium text-center border-b-2 transition-colors",
              activeTab === tab ? "text-brand-primary border-brand-primary" : "text-text-tertiary hover:text-text-primary border-transparent"
            )}
          >
            {tab === "variables" && "Variables"}
            {tab === "watch" && "Watch"}
            {tab === "callstack" && "Call Stack"}
          </button>
        ))}
      </div>

      <div className="inspector-toolbar px-2 py-1.5 border-b border-editor-border flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-tertiary" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter..."
            className="input w-full pl-8 pr-2 py-1 text-xs"
          />
        </div>
        {activeTab === "variables" && (
          <>
            <button type="button" onClick={() => setShowPinnedOnly(!showPinnedOnly)} className={clsx("p-1.5 rounded transition-colors", showPinnedOnly ? "text-brand-primary bg-brand-primary-light" : "text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary")} aria-label="Show pinned only"><Filter className="w-4 h-4" /></button>
            <div className="relative">
              <button type="button" className="p-1.5 rounded text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary" aria-label="Filter by scope"><Filter className="w-4 h-4" /></button>
            </div>
          </>
        )}
        {activeTab === "watch" && (
          <button type="button" onClick={() => onWatchAdd("")} className="p-1.5 rounded text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary" aria-label="Add watch expression"><Plus className="w-4 h-4" /></button>
        )}
      </div>

      <div className="inspector-content flex-1 overflow-y-auto scrollbar-thin p-2">
        {activeTab === "variables" && (
          <div className="space-y-1">
            {filteredVariables.length === 0 ? (
              <div className="text-center py-8 text-text-tertiary"><p className="text-sm">No variables</p></div>
            ) : (
              filteredVariables.map((v) => (
                <VariableRow
                  key={v.id}
                  variable={v}
                  onPin={() => onVariablePin(v.id)}
                  onUnpin={() => onVariableUnpin(v.id)}
                  searchQuery={searchQuery}
                />
              ))
            )}
          </div>
        )}

        {activeTab === "watch" && (
          <div className="space-y-1">
            {watchExpressions.length === 0 ? (
              <div className="text-center py-8 text-text-tertiary"><p className="text-sm">No watch expressions</p><p className="text-xs mt-1">Click + to add</p></div>
            ) : (
              watchExpressions.map((w) => (
                <WatchRow
                  key={w.id}
                  watch={w}
                  onRemove={() => onWatchRemove(w.id)}
                  onEdit={(expr) => onWatchEdit(w.id, expr)}
                  searchQuery={searchQuery}
                />
              ))
            )}
          </div>
        )}

        {activeTab === "callstack" && (
          <div className="space-y-1">
            {callStack.length === 0 ? (
              <div className="text-center py-8 text-text-tertiary"><p className="text-sm">Call stack empty</p></div>
            ) : (
              callStack.map((frame, index) => (
                <CallStackFrame
                  key={frame.id}
                  frame={frame}
                  index={index}
                  isSelected={index === selectedFrame}
                  onSelect={() => onFrameSelect(index)}
                />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

import { useRef } from "react";
import { Check, Edit, Trash2 } from "lucide-react";