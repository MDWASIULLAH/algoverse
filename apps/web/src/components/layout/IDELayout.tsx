import { useState, useCallback, useRef, useEffect } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { clsx } from "clsx";
import { useUIStore } from "@stores/uiStore";
import { useEditorStore } from "@stores/editorStore";
import { useExecutionStore } from "@stores/executionStore";
import { EditorTabs } from "@editor/EditorTabs";
import { MonacoEditor } from "@editor/MonacoEditor";
import { FileExplorer } from "@editor/FileExplorer";
import { ProblemsPanel } from "@editor/ProblemsPanel";
import { ExecutionTimeline } from "@editor/ExecutionTimeline";
import { VariableInspector } from "@editor/VariableInspector";
import { ConsolePanel } from "@editor/ConsolePanel";
import { DebugToolbar } from "@editor/DebugToolbar";
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Layout, Maximize2, Minimize2, Terminal, Bug, Eye, List, Search, Bookmark, Layers, Cpu, Zap, Settings, Menu, X, Sparkles } from "lucide-react";
import * as traceSchema from "@algoverse/trace-schema";
import * as monaco from "monaco-editor";
import { MentorPanel } from "@features/mentor/MentorPanel";
import { gatherMentorContext } from "@features/mentor/MentorContext";
import { TraceFrame, CallFrame, VariableValue, Language, ExecutionStatus, SourceLocation, Diagnostic } from "@algoverse/trace-schema";

interface IDELayoutProps {
  children?: React.ReactNode;
}

export function IDELayout({ children }: IDELayoutProps) {
  const {
    theme,
    resolvedTheme,
    leftSidebarOpen,
    rightSidebarOpen,
    bottomPanelOpen,
    leftSidebarTab,
    rightSidebarTab,
    bottomPanelTab,
    editorFullscreen,
    visualizationFullscreen,
    sidebarWidths,
    bottomPanelHeight,
    setLeftSidebarOpen,
    setRightSidebarOpen,
    setBottomPanelOpen,
    setLeftSidebarTab,
    setRightSidebarTab,
    setBottomPanelTab,
    setEditorFullscreen,
    setVisualizationFullscreen,
    setLeftSidebarWidth,
    setRightSidebarWidth,
    setBottomPanelHeight,
    toggleLeftSidebar,
    toggleRightSidebar,
    toggleBottomPanel,
  } = useUIStore();

  const { openFiles, activeFileId, setActiveFile, updateFileContent, updateFileCursor, updateFileSelection, updateFileScroll, markFileDirty, addFile, removeFile } = useEditorStore();
  const { frames, currentFrameIndex, isPlaying, playbackSpeed, breakpoints, watchExpressions, callStack, variables, setCurrentFrameIndex, setPlaybackState, toggleBreakpoint } = useExecutionStore();
  const { diagnostics, filteredDiagnostics, filter, setFilter, refresh, getDiagnosticsForFile } = useDiagnostics();
  const { execute, debug, visualize, stop, isExecuting } = useExecution();

  const activeFile = openFiles.find((f) => f.id === activeFileId);
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showQuickOpen, setShowQuickOpen] = useState(false);

  const handleEditorMount = useCallback((editor: monaco.editor.IStandaloneCodeEditor, monacoLib: typeof monaco) => {
    editorRef.current = editor;
    if (activeFile) {
      if (activeFile.cursorPosition) editor.setPosition(activeFile.cursorPosition);
      if (activeFile.selection) editor.setSelection(activeFile.selection);
      if (activeFile.scrollTop !== undefined) editor.setScrollTop(activeFile.scrollTop);
      if (activeFile.scrollLeft !== undefined) editor.setScrollLeft(activeFile.scrollLeft);
    }
  }, [activeFile]);

  const handleContentChange = useCallback((value: string) => {
    if (activeFileId) {
      updateFileContent(activeFileId, value);
      markFileDirty(activeFileId, true);
    }
  }, [activeFileId, updateFileContent, markFileDirty]);

  const handleCursorChange = useCallback((position: monaco.Position | null) => {
    if (activeFileId && position) {
      updateFileCursor(activeFileId, position);
    }
  }, [activeFileId, updateFileCursor]);

  const handleSelectionChange = useCallback((selection: monaco.Selection | null) => {
    if (activeFileId && selection) {
      updateFileSelection(activeFileId, selection);
    }
  }, [activeFileId, updateFileSelection]);

  const handleScroll = useCallback(() => {
    if (activeFileId && editorRef.current) {
      updateFileScroll(activeFileId, editorRef.current.getScrollTop(), editorRef.current.getScrollLeft());
    }
  }, [activeFileId, updateFileScroll]);

  const handleRun = useCallback(() => {
    if (activeFile) {
      execute(activeFile.content, activeFile.language);
    }
  }, [activeFile, execute]);

  const handleDebug = useCallback(() => {
    if (activeFile) {
      debug(activeFile.content, activeFile.language);
    }
  }, [activeFile, debug]);

  const handleVisualize = useCallback(() => {
    if (activeFile) {
      visualize(activeFile.content, activeFile.language);
    }
  }, [activeFile, visualize]);

  const handleStop = useCallback(() => {
    stop();
  }, [stop]);

  const handleStepOver = useCallback(() => {
    setPlaybackState({ isPlaying: false });
    if (currentFrameIndex < frames.length - 1) {
      setCurrentFrameIndex(currentFrameIndex + 1);
    }
  }, [frames.length, currentFrameIndex, setPlaybackState, setCurrentFrameIndex]);

  const handleStepInto = useCallback(() => {
    setPlaybackState({ isPlaying: false });
    if (currentFrameIndex < frames.length - 1) {
      setCurrentFrameIndex(currentFrameIndex + 1);
    }
  }, [frames.length, currentFrameIndex, setPlaybackState, setCurrentFrameIndex]);

  const handleStepOut = useCallback(() => {
    setPlaybackState({ isPlaying: false });
    if (currentFrameIndex > 0) {
      setCurrentFrameIndex(currentFrameIndex - 1);
    }
  }, [currentFrameIndex, setPlaybackState, setCurrentFrameIndex]);

  const handleSpeedChange = useCallback((speed: number) => {
    setPlaybackState({ playbackSpeed: speed });
  }, [setPlaybackState]);

  const handleToggleConsole = useCallback(() => {
    toggleBottomPanel();
    if (!bottomPanelOpen) {
      setBottomPanelTab("console");
    }
  }, [toggleBottomPanel, bottomPanelOpen, setBottomPanelTab]);

  const handleToggleFullscreen = useCallback(() => {
    setEditorFullscreen(!editorFullscreen);
  }, [editorFullscreen, setEditorFullscreen]);

  const handleFrameChange = useCallback((frame: number) => {
    setCurrentFrameIndex(frame);
  }, [setCurrentFrameIndex]);

  const handleDiagnosticClick = useCallback((diagnostic: any) => {
    if (activeFileId && diagnostic.filePath) {
      // Open file and go to line
    }
  }, [activeFileId]);

  const handleFilterChange = useCallback((newFilter: any) => {
    setFilter(newFilter);
  }, [setFilter]);

  const totalDuration = frames.reduce((sum, f) => sum + f.metrics.durationNs, 0);

  // Gather mentor context from current state
  const mentorContext = useMemo(() => {
    if (!activeFile) return null;

    const traceFrames: TraceFrame[] = frames.map((f) => ({
      frameId: f.frameId,
      timestamp: f.timestamp,
      relativeTime: f.relativeTime,
      location: f.location,
      callStack: f.callStack,
      variables: f.variables,
      events: f.events,
      highlights: f.highlights,
      metrics: f.metrics,
    }));

    const mentorVars = new Map<string, VariableValue>();
    variables.forEach((value, key) => {
      mentorVars.set(key, value);
    });

    const mentorDiagnostics: Diagnostic[] = diagnostics.map((d) => ({
      file: d.filePath || activeFile?.path || "",
      line: d.line,
      column: d.column,
      endLine: d.endLine,
      endColumn: d.endColumn,
      severity: d.severity,
      message: d.message,
      code: d.code,
      source: d.source,
    }));

    const mentorCallStack: CallFrame[] = callStack.map((frame, index) => ({
      id: index,
      function: frame.function,
      location: frame.location,
      locals: frame.locals,
      args: frame.args,
      thisArg: frame.thisArg,
      returnAddress: frame.returnAddress,
    }));

    return gatherMentorContext({
      sourceCode: activeFile.content,
      language: activeFile.language as Language,
      activeFrameIndex: currentFrameIndex >= 0 ? currentFrameIndex : null,
      frames: traceFrames,
      highlightedLine: frames[currentFrameIndex]?.location.line || null,
      selectedCode: null,
      variables: mentorVars,
      diagnostics: mentorDiagnostics,
      testResults: [],
      callStack: mentorCallStack,
      executionStatus: isExecuting ? "running" : frames.length > 0 ? "paused" : "idle",
      userLevel: "beginner",
      userLanguage: "en",
    });
  }, [activeFile, frames, currentFrameIndex, variables, diagnostics, callStack, isExecuting]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", resolvedTheme === "dark");
  }, [resolvedTheme]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "p") {
        e.preventDefault();
        setShowQuickOpen(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "P") {
        e.preventDefault();
        setShowCommandPalette(true);
      }
      if (e.key === "F11") {
        e.preventDefault();
        setEditorFullscreen(!editorFullscreen);
      }
      if (e.key === "Escape") {
        setShowCommandPalette(false);
        setShowQuickOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [editorFullscreen, setEditorFullscreen]);

  return (
    <div className={clsx("ide-layout flex h-screen w-full bg-bg-primary", editorFullscreen && "editor-fullscreen", visualizationFullscreen && "visualization-fullscreen")}>
      <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={toggleLeftSidebar} aria-hidden="true" />

      <aside className={clsx("fixed inset-y-0 left-0 z-50 bg-bg-primary border-r border-border-primary transition-all duration-200 lg:translate-x-0", leftSidebarOpen ? "translate-x-0 w-[var(--left-sidebar-width)]" : "-translate-x-full w-0")} style={{ "--left-sidebar-width": `${sidebarWidths.left}px` }} aria-label="Left sidebar">
        <div className="flex h-16 items-center justify-between px-3 border-b border-editor-border">
          <h3 className="text-sm font-semibold text-text-primary">Explorer</h3>
          <button type="button" onClick={toggleLeftSidebar} className="lg:hidden p-1.5 rounded text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary"><X className="w-4 h-4" /></button>
        </div>
        <div className="flex h-[calc(100%-4rem)] flex-col">
          <div className="sidebar-tabs flex border-b border-editor-border" role="tablist">
            {["explorer", "catalogue", "problems", "bookmarks"].map((tab) => (
              <button key={tab} type="button" role="tab" aria-selected={leftSidebarTab === tab} onClick={() => setLeftSidebarTab(tab as any)} className={clsx("flex-1 py-2 px-2 text-xs font-medium text-center border-b-2 transition-colors", leftSidebarTab === tab ? "text-brand-primary border-brand-primary" : "text-text-tertiary hover:text-text-primary border-transparent")}>{tab.charAt(0).toUpperCase() + tab.slice(1)}</button>
            ))}
          </div>
          <div className="flex-1 overflow-hidden">
            {leftSidebarTab === "explorer" && (
              <FileExplorer
                rootNodes={[]}
                onFileSelect={() => {}}
                onFileCreate={() => {}}
                onFileRename={() => {}}
                onFileDelete={() => {}}
                onFileDuplicate={() => {}}
                onImportFiles={() => {}}
                onExportFiles={() => {}}
              />
            )}
            {leftSidebarTab === "problems" && (
              <ProblemsPanel diagnostics={diagnostics} onDiagnosticClick={handleDiagnosticClick} onFilterChange={handleFilterChange} filter={filter} activeFilePath={activeFile?.path} />
            )}
            {leftSidebarTab === "catalogue" && <div className="p-4 text-text-tertiary text-sm">Algorithm Catalogue - Coming Soon</div>}
            {leftSidebarTab === "bookmarks" && <div className="p-4 text-text-tertiary text-sm">Bookmarks - Coming Soon</div>}
          </div>
        </div>
      </aside>

      <PanelGroup direction="horizontal" className="flex-1 flex h-full">
        <Panel defaultSize={100 - (sidebarWidths.right / window.innerWidth) * 100} minSize={20} maxSize={80} onResize={setLeftSidebarWidth}>
          <div className="flex h-full flex-col">
            <div className="editor-header flex items-center justify-between h-10 px-3 border-b border-editor-border bg-editor-bgSecondary">
              <div className="flex items-center gap-2">
                <EditorTabs tabs={openFiles.map((f) => ({ id: f.id, filePath: f.path, fileName: f.name, language: f.language, isDirty: f.isDirty, isActive: f.id === activeFileId }))} activeTabId={activeFileId} onTabClick={setActiveFile} onTabClose={removeFile} onNewFile={() => addFile({ path: "untitled", name: "untitled.py", language: "python", content: "", isDirty: false })} />
              </div>
              <div className="flex items-center gap-2">
                <select value={activeFile?.language || "python"} onChange={(e) => activeFileId && updateFileContent(activeFileId, "")} className="input text-xs py-1 px-2 bg-transparent w-auto" disabled>{["python", "javascript", "typescript", "cpp", "java", "dart", "go", "rust", "c", "csharp"].map((l) => <option key={l} value={l}>{l}</option>)}</select>
              </div>
            </div>
            <div className="editor-content flex-1 relative overflow-hidden">
              {activeFile ? (
                <MonacoEditor
                  value={activeFile.content}
                  language={activeFile.language}
                  theme={theme}
                  fontSize={14}
                  onMount={handleEditorMount}
                  onChange={handleContentChange}
                  onCursorPositionChange={handleCursorChange}
                  onSelectionChange={handleSelectionChange}
                  executionLine={frames[currentFrameIndex]?.location.line || null}
                  breakpoints={breakpoints.get(activeFile.path) || new Map()}
                  decorations={getDiagnosticsForFile(activeFile.path).map((d) => ({
                    range: new monaco.Range(d.line, d.column, d.endLine || d.line, d.endColumn || d.column + 1),
                    options: { className: `diagnostic-${d.severity}`, hoverMessage: { value: d.message } },
                  }))}
                />
              ) : (
                <div className="flex h-full items-center justify-center text-text-tertiary"><div className="text-center"><Layers className="w-16 h-16 mx-auto mb-4 opacity-50" /><p className="text-sm">No file open</p><p className="text-xs mt-1">Create or open a file to start coding</p></div></div>
              )}
            </div>
          </div>
        </Panel>

        <PanelResizeHandle className="w-1 bg-border-primary hover:bg-brand-primary transition-colors" />

        <Panel defaultSize={(sidebarWidths.right / window.innerWidth) * 100} minSize={15} maxSize={50} onResize={setRightSidebarWidth}>
          <aside className={clsx("h-full flex flex-col bg-bg-primary border-l border-editor-border", rightSidebarOpen ? "w-[var(--right-sidebar-width)]" : "w-0")} style={{ "--right-sidebar-width": `${sidebarWidths.right}px` }} aria-label="Right sidebar">
            <div className="flex h-10 items-center justify-between px-3 border-b border-editor-border">
              <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-primary" />
                Visualization
              </h3>
              <button type="button" onClick={toggleRightSidebar} className="lg:hidden p-1.5 rounded text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary"><X className="w-4 h-4" /></button>
            </div>
            <div className="flex h-[calc(100%-4rem)] flex-col">
              <div className="sidebar-tabs flex border-b border-editor-border" role="tablist">
                {["visualization", "variables", "memory", "callstack", "mentor"].map((tab) => (
                  <button key={tab} type="button" role="tab" aria-selected={rightSidebarTab === tab} onClick={() => setRightSidebarTab(tab as any)} className={clsx("flex-1 py-2 px-2 text-xs font-medium text-center border-b-2 transition-colors", rightSidebarTab === tab ? "text-brand-primary border-brand-primary" : "text-text-tertiary hover:text-text-primary border-transparent")}>{tab.charAt(0).toUpperCase() + tab.slice(1)}</button>
                ))}
              </div>
              <div className="flex-1 overflow-hidden">
                {rightSidebarTab === "visualization" && <div className="flex h-full items-center justify-center text-text-tertiary"><Eye className="w-12 h-12 opacity-50" /><span className="sr-only">3D Visualization - Coming Soon</span></div>}
                {rightSidebarTab === "variables" && activeFile && <VariableInspector variables={[]} watchExpressions={watchExpressions} callStack={callStack} selectedFrame={currentFrameIndex} onVariablePin={() => {}} onVariableUnpin={() => {}} onWatchAdd={() => {}} onWatchRemove={() => {}} onWatchEdit={() => {}} onFrameSelect={handleFrameChange} searchQuery={filter.searchQuery} onSearchChange={(q) => setFilter({ searchQuery: q })} filterScope={filter.severity} onFilterChange={() => {}} />}
                {rightSidebarTab === "memory" && <div className="p-4 text-text-tertiary text-sm">Memory Inspector - Coming Soon</div>}
                {rightSidebarTab === "callstack" && <div className="p-4 text-text-tertiary text-sm">Call Stack - See Variables tab</div>}
                {rightSidebarTab === "mentor" && mentorContext && <MentorPanel />}
              </div>
            </div>
          </aside>
        </Panel>
      </PanelGroup>

      <PanelGroup direction="vertical" className="w-full">
        <Panel defaultSize={100 - (bottomPanelHeight / window.innerHeight) * 100} minSize={10} maxSize={85} onResize={setBottomPanelHeight}>
          <div className="w-full h-full" />
        </Panel>

        <PanelResizeHandle className="h-1 bg-border-primary hover:bg-brand-primary transition-colors" />

        <Panel defaultSize={(bottomPanelHeight / window.innerHeight) * 100} minSize={5} maxSize={50} onResize={setBottomPanelHeight}>
          <div className={clsx("w-full h-full flex flex-col bg-bg-primary border-t border-editor-border", bottomPanelOpen ? "h-[var(--bottom-panel-height)]" : "h-0")} style={{ "--bottom-panel-height": `${bottomPanelHeight}px` }} aria-label="Bottom panel">
            <div className="flex h-10 items-center justify-between px-3 border-b border-editor-border">
              <h3 className="text-sm font-semibold text-text-primary">Console</h3>
              <div className="flex items-center gap-1">
                <button type="button" onClick={toggleBottomPanel} className="lg:hidden p-1.5 rounded text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary"><X className="w-4 h-4" /></button>
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
              <div className="sidebar-tabs flex border-b border-editor-border" role="tablist">
                {["console", "problems", "tests", "timeline"].map((tab) => (
                  <button key={tab} type="button" role="tab" aria-selected={bottomPanelTab === tab} onClick={() => setBottomPanelTab(tab as any)} className={clsx("flex-1 py-2 px-2 text-xs font-medium text-center border-b-2 transition-colors", bottomPanelTab === tab ? "text-brand-primary border-brand-primary" : "text-text-tertiary hover:text-text-primary border-transparent")}>{tab.charAt(0).toUpperCase() + tab.slice(1)}</button>
                ))}
              </div>
              <div className="flex-1 overflow-hidden">
                {bottomPanelTab === "console" && <ConsolePanel entries={[]} onClear={() => {}} onCopy={() => {}} onExport={() => {}} onInput={() => {}} isConnected={false} filter={{ showStdout: true, showStderr: true, showSystem: true, searchQuery: "" }} onFilterChange={() => {}} />}
                {bottomPanelTab === "problems" && <ProblemsPanel diagnostics={diagnostics} onDiagnosticClick={handleDiagnosticClick} onFilterChange={handleFilterChange} filter={filter} activeFilePath={activeFile?.path} />}
                {bottomPanelTab === "timeline" && frames.length > 0 && <ExecutionTimeline frames={frames} currentFrame={currentFrameIndex} onFrameChange={handleFrameChange} onPlay={() => setPlaybackState({ isPlaying: true })} onPause={() => setPlaybackState({ isPlaying: false })} onStop={() => { setPlaybackState({ isPlaying: false }); setCurrentFrameIndex(0); }} onStepBack={() => currentFrameIndex > 0 && setCurrentFrameIndex(currentFrameIndex - 1)} onStepForward={() => currentFrameIndex < frames.length - 1 && setCurrentFrameIndex(currentFrameIndex + 1)} isPlaying={isPlaying} playbackSpeed={playbackSpeed} onSpeedChange={handleSpeedChange} totalDuration={totalDuration} />}
                {bottomPanelTab === "tests" && <div className="p-4 text-text-tertiary text-sm">Test Runner - Coming Soon</div>}
              </div>
            </div>
          </div>
        </Panel>
      </PanelGroup>

      <DebugToolbar status={isExecuting ? "running" : frames.length > 0 ? "paused" : "idle"} onRun={handleRun} onDebug={handleDebug} onVisualize={handleVisualize} onStop={handleStop} onStepOver={handleStepOver} onStepInto={handleStepInto} onStepOut={handleStepOut} onRestart={() => { if (activeFile) execute(activeFile.content, activeFile.language); }} onSettings={() => {}} onToggleConsole={handleToggleConsole} onToggleFullscreen={handleToggleFullscreen} isFullscreen={editorFullscreen} playbackSpeed={playbackSpeed} onSpeedChange={handleSpeedChange} showConsole={bottomPanelTab === "console"} breakpointCount={Array.from(breakpoints.values()).reduce((sum, m) => sum + m.size, 0)} />
    </div>
  );
}

import { useExecution } from "@hooks/useExecution";
import { useDiagnostics } from "@hooks/useDiagnostics";
import { useMemo } from "react";

