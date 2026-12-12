import { useRef, useEffect, useCallback, useState } from "react";
import { Terminal, Trash2, Copy, Download, Search, ChevronDown, Filter, X } from "lucide-react";
import { clsx } from "clsx";

interface ConsoleEntry {
  id: string;
  timestamp: Date;
  type: "stdout" | "stderr" | "system" | "input" | "result";
  text: string;
  ansi?: boolean;
}

interface ConsolePanelProps {
  entries: ConsoleEntry[];
  onClear: () => void;
  onCopy: () => void;
  onExport: () => void;
  onInput: (input: string) => void;
  isConnected: boolean;
  filter: ConsoleFilter;
  onFilterChange: (filter: ConsoleFilter) => void;
}

interface ConsoleFilter {
  showStdout: boolean;
  showStderr: boolean;
  showSystem: boolean;
  searchQuery: string;
}

const TYPE_COLORS = {
  stdout: "text-text-primary",
  stderr: "text-error-icon",
  system: "text-info-icon",
  input: "text-brand-primary",
  result: "text-success-icon",
};

const TYPE_PREFIXES = {
  stdout: "",
  stderr: "⚠ ",
  system: "ℹ ",
  input: "> ",
  result: "✓ ",
};

function ConsoleEntryComponent({ entry, searchQuery }: { entry: ConsoleEntry; searchQuery: string }) {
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

  const formatAnsi = (text: string) => {
    // Simple ANSI color parsing
    const ansiRegex = /\x1b\[([0-9;]*)m/g;
    const parts = text.split(ansiRegex);
    return (
      <span className="font-mono text-xs whitespace-pre-wrap">
        {parts.map((part, i) => (
          <span key={i} style={{ color: getAnsiColor(parts[i - 1]) }}>
            {highlight(part)}
          </span>
        ))}
      </span>
    );
  };

  const getAnsiColor = (code: string) => {
    const codes = code.split(";").map(Number);
    // Simplified ANSI color mapping
    if (codes.includes(31)) return "var(--color-error)";
    if (codes.includes(32)) return "var(--color-success)";
    if (codes.includes(33)) return "var(--color-warning)";
    if (codes.includes(34)) return "var(--color-brand)";
    if (codes.includes(35)) return "var(--color-purple)";
    if (codes.includes(36)) return "var(--color-cyan)";
    return "inherit";
  };

  return (
    <div className={clsx("console-entry flex gap-2 px-2 py-1 border-b border-border-primary/50", TYPE_COLORS[entry.type])}>
      <span className="text-xs text-text-tertiary font-mono whitespace-nowrap shrink-0">{entry.timestamp.toLocaleTimeString()}</span>
      <span className="font-mono text-xs">{TYPE_PREFIXES[entry.type]}</span>
      <span className="flex-1 min-w-0 break-all">{entry.ansi ? formatAnsi(entry.text) : highlight(entry.text)}</span>
    </div>
  );
}

export function ConsolePanel({
  entries,
  onClear,
  onCopy,
  onExport,
  onInput,
  isConnected,
  filter,
  onFilterChange,
}: ConsolePanelProps) {
  const [inputValue, setInputValue] = useState("");
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const entriesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    entriesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [entries]);

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      if (entry.type === "stdout" && !filter.showStdout) return false;
      if (entry.type === "stderr" && !filter.showStderr) return false;
      if (entry.type === "system" && !filter.showSystem) return false;
      if (filter.searchQuery) {
        const query = filter.searchQuery.toLowerCase();
        if (!entry.text.toLowerCase().includes(query)) return false;
      }
      return true;
    });
  }, [entries, filter]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && inputValue.trim()) {
      onInput(inputValue.trim());
      setInputValue("");
    }
  };

  const handleCopyAll = () => {
    const text = filteredEntries.map((e) => `${e.timestamp.toISOString()} [${e.type}] ${e.text}`).join("\n");
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="console-panel flex flex-col h-full bg-bg-primary border-t border-editor-border">
      <div className="console-header flex items-center justify-between px-3 py-2 border-b border-editor-border">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-text-secondary" />
          <h3 className="text-sm font-semibold text-text-primary">Console</h3>
          <span className={clsx("badge px-1.5 py-0.5 text-xs", isConnected ? "badge-success" : "badge-error")}>
            {isConnected ? "Connected" : "Disconnected"}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <div className="relative">
            <button type="button" onClick={() => setShowFilterMenu(!showFilterMenu)} className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-text-secondary bg-bg-tertiary rounded hover:bg-bg-secondary" aria-label="Filter" aria-expanded={showFilterMenu}>
              <Filter className="w-3.5 h-3.5" />
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {showFilterMenu && (
              <div className="absolute bottom-full right-0 mb-1 bg-bg-primary border border-border-primary rounded-lg shadow-dropdown z-popover py-1 animate-fade-in w-48">
                <label className="flex items-center gap-2 px-3 py-2 text-sm"><input type="checkbox" checked={filter.showStdout} onChange={(e) => onFilterChange({ ...filter, showStdout: e.target.checked })} className="accent-brand-primary" /> Stdout</label>
                <label className="flex items-center gap-2 px-3 py-2 text-sm"><input type="checkbox" checked={filter.showStderr} onChange={(e) => onFilterChange({ ...filter, showStderr: e.target.checked })} className="accent-brand-primary" /> Stderr</label>
                <label className="flex items-center gap-2 px-3 py-2 text-sm"><input type="checkbox" checked={filter.showSystem} onChange={(e) => onFilterChange({ ...filter, showSystem: e.target.checked })} className="accent-brand-primary" /> System</label>
                <hr className="my-1 border-border-primary" />
                <div className="px-3 py-2">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-tertiary" />
                  <input type="text" value={filter.searchQuery} onChange={(e) => onFilterChange({ ...filter, searchQuery: e.target.value })} placeholder="Search..." className="input w-full pl-8 pr-2 py-1 text-xs" />
                </div>
              </div>
            )}
          </div>
          <button type="button" onClick={onCopy} className="p-1.5 rounded text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary" aria-label="Copy all"><Copy className="w-4 h-4" /></button>
          <button type="button" onClick={onExport} className="p-1.5 rounded text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary" aria-label="Export"><Download className="w-4 h-4" /></button>
          <button type="button" onClick={onClear} className="p-1.5 rounded text-text-tertiary hover:text-error-icon hover:bg-error-bg/10" aria-label="Clear"><Trash2 className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="console-output flex-1 overflow-y-auto scrollbar-thin p-2 space-y-1">
        {filteredEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-text-tertiary">
            <Terminal className="w-12 h-12 mb-3 opacity-50" />
            <p className="text-sm">No output</p>
          </div>
        ) : (
          filteredEntries.map((entry) => (
            <ConsoleEntryComponent key={entry.id} entry={entry} searchQuery={filter.searchQuery} />
          ))
        )}
        <div ref={entriesEndRef} />
      </div>

      <div className="console-input px-3 py-2 border-t border-editor-border">
        <div className="flex items-center gap-2">
          <span className="text-brand-primary font-mono text-sm">{">"}</span>
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type command..."
            className="input flex-1 text-sm"
            disabled={!isConnected}
          />
        </div>
      </div>
    </div>
  );
}

import { useMemo } from "react";