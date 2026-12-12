import { useEffect, useRef, useCallback, useState, useMemo } from 'react';
import Editor from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import { useMonaco } from '@hooks/useMonaco';
import { useEditorState } from '@hooks/useEditorState';
import { useDiagnostics } from '@hooks/useDiagnostics';
import * as traceSchema from '@algoverse/trace-schema';
import { clsx } from 'clsx';

export interface MonacoEditorProps {
  value?: string;
  language?: traceSchema.Language;
  theme?: 'vs-dark' | 'vs-light' | 'hc-black' | 'algoverse-dark' | 'algoverse-light';
  fontSize?: number;
  lineNumbers?: 'on' | 'off' | 'relative' | 'interval';
  minimap?: boolean;
  folding?: boolean;
  wordWrap?: 'off' | 'on' | 'wordWrapColumn' | 'bounded';
  readOnly?: boolean;
  tabSize?: number;
  insertSpaces?: boolean;
  autoIndent?: 'none' | 'keep' | 'brackets' | 'advanced' | 'full';
  bracketPairColorization?: boolean;
  autoClosingBrackets?: 'always' | 'languageDefined' | 'beforeWhitespace' | 'never';
  autoClosingQuotes?: 'always' | 'languageDefined' | 'beforeWhitespace' | 'never';
  formatOnSave?: boolean;
  formatOnPaste?: boolean;
  findWidget?: boolean;
  multiCursorModifier?: 'ctrlCmd' | 'alt';
  decorations?: monaco.editor.IModelDeltaDecoration[];
  executionLine?: number | null;
  breakpoints?: Map<number, boolean>;
  enableHover?: boolean;
  enableCompletion?: boolean;
  enableCodeLens?: boolean;
  placeholder?: string;
  ariaLabel?: string;
  onChange?: (value: string, event: monaco.editor.IModelContentChangedEvent) => void;
  onCursorPositionChange?: (position: monaco.Position | null) => void;
  onSelectionChange?: (selection: monaco.Selection | null) => void;
  onMount?: (editor: monaco.editor.IStandaloneCodeEditor, monaco: typeof monaco) => void;
  onBeforeMount?: (monaco: typeof monaco) => void;
  onKeyDown?: (event: monaco.IKeyboardEvent) => void;
  onContextMenu?: (event: monaco.editor.IEditorMouseEvent) => void;
  className?: string;
  height?: string;
  width?: string;
}

const DEFAULT_LANGUAGE: traceSchema.Language = 'python';
const DEFAULT_THEME = 'algoverse-dark';
const DEFAULT_FONT_SIZE = 14;
const DEFAULT_TAB_SIZE = 2;

const ALGOVERSE_DARK_THEME = {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '#8b949e', fontStyle: 'italic' },
    { token: 'keyword', foreground: '#ff7b72' },
    { token: 'keyword.control', foreground: '#ff7b72' },
    { token: 'keyword.operator', foreground: '#ff7b72' },
    { token: 'string', foreground: '#a5d6ff' },
    { token: 'number', foreground: '#79c0ff' },
    { token: 'number.hex', foreground: '#79c0ff' },
    { token: 'regexp', foreground: '#a5d6ff' },
    { token: 'function', foreground: '#d2a8ff' },
    { token: 'function.call', foreground: '#d2a8ff' },
    { token: 'variable', foreground: '#ffa657' },
    { token: 'variable.parameter', foreground: '#ffa657' },
    { token: 'variable.other', foreground: '#ffa657' },
    { token: 'type', foreground: '#ff7b72' },
    { token: 'class', foreground: '#ff7b72' },
    { token: 'interface', foreground: '#ff7b72' },
    { token: 'namespace', foreground: '#ff7b72' },
    { token: 'operator', foreground: '#ff7b72' },
    { token: 'punctuation', foreground: '#c9d1d9' },
    { token: 'constant', foreground: '#79c0ff' },
    { token: 'constant.language', foreground: '#ff7b72' },
    { token: 'constant.numeric', foreground: '#79c0ff' },
    { token: 'constant.character', foreground: '#a5d6ff' },
    { token: 'constant.other', foreground: '#79c0ff' },
    { token: 'attribute', foreground: '#d2a8ff' },
    { token: 'tag', foreground: '#ff7b72' },
    { token: 'delimiter', foreground: '#c9d1d9' },
    { token: 'meta', foreground: '#c9d1d9' },
    { token: 'invalid', foreground: '#f85149' },
  ],
  colors: {
    'editor.background': '#0d1117',
    'editor.foreground': '#e6edf3',
    'editor.lineHighlightBackground': '#161b22',
    'editor.lineHighlightBorder': '#30363d',
    'editor.selectionBackground': 'rgba(96, 165, 250, 0.3)',
    'editor.inactiveSelectionBackground': 'rgba(96, 165, 250, 0.15)',
    'editorCursor.foreground': '#60a5fa',
    'editorWhitespace.foreground': '#30363d',
    'editorIndentGuide.background': '#30363d',
    'editorIndentGuide.activeBackground': '#484f58',
    'editorLineNumber.foreground': '#484f58',
    'editorLineNumber.activeForeground': '#c9d1d9',
    'editorBracketMatch.background': 'rgba(245, 158, 11, 0.5)',
    'editorBracketMatch.border': '#f59e0b',
    'editor.findMatchBackground': 'rgba(245, 158, 11, 0.3)',
    'editor.findMatchHighlightBackground': 'rgba(245, 158, 11, 0.1)',
    'editor.wordHighlightBackground': 'rgba(96, 165, 250, 0.2)',
    'editor.wordHighlightStrongBackground': 'rgba(96, 165, 250, 0.4)',
    'editor.minimapSliderBackground': '#484f58',
    'editor.minimapSliderHoverBackground': '#586069',
    'editor.minimapSliderActiveBackground': '#6e7681',
    'scrollbarSlider.background': '#30363d',
    'scrollbarSlider.hoverBackground': '#484f58',
    'scrollbarSlider.activeBackground': '#586069',
    'editorGutter.background': '#0d1117',
    'editorGutter.modifiedBackground': '#f59e0b',
    'editorGutter.addedBackground': '#22c55e',
    'editorGutter.deletedBackground': '#ef4444',
    'diffEditor.insertedTextBackground': 'rgba(34, 197, 94, 0.2)',
    'diffEditor.removedTextBackground': 'rgba(239, 68, 68, 0.2)',
    'editorError.foreground': '#f85149',
    'editorWarning.foreground': '#d29922',
    'editorInfo.foreground': '#58a6ff',
    'editorHint.foreground': '#a5d6ff',
    'peekViewEditor.background': '#161b22',
    'peekViewResult.background': '#161b22',
    'peekViewTitle.background': '#161b22',
    'editorHoverWidget.background': '#161b22',
    'editorHoverWidget.border': '#30363d',
    'editorSuggestWidget.background': '#161b22',
    'editorSuggestWidget.border': '#30363d',
    'editorSuggestWidget.selectedBackground': '#30363d',
    'editorSuggestWidget.highlightForeground': '#60a5fa',
    'editorWidget.background': '#161b22',
    'editorWidget.border': '#30363d',
  },
};

const ALGOVERSE_LIGHT_THEME = {
  base: 'vs-light',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '#6a737d', fontStyle: 'italic' },
    { token: 'keyword', foreground: '#cf222e' },
    { token: 'keyword.control', foreground: '#cf222e' },
    { token: 'keyword.operator', foreground: '#cf222e' },
    { token: 'string', foreground: '#0a3069' },
    { token: 'number', foreground: '#005cc5' },
    { token: 'number.hex', foreground: '#005cc5' },
    { token: 'regexp', foreground: '#0a3069' },
    { token: 'function', foreground: '#8250df' },
    { token: 'function.call', foreground: '#8250df' },
    { token: 'variable', foreground: '#9a6700' },
    { token: 'variable.parameter', foreground: '#9a6700' },
    { token: 'variable.other', foreground: '#9a6700' },
    { token: 'type', foreground: '#cf222e' },
    { token: 'class', foreground: '#cf222e' },
    { token: 'interface', foreground: '#cf222e' },
    { token: 'namespace', foreground: '#cf222e' },
    { token: 'operator', foreground: '#cf222e' },
    { token: 'punctuation', foreground: '#24292f' },
    { token: 'constant', foreground: '#005cc5' },
    { token: 'constant.language', foreground: '#cf222e' },
    { token: 'constant.numeric', foreground: '#005cc5' },
    { token: 'constant.character', foreground: '#0a3069' },
    { token: 'constant.other', foreground: '#005cc5' },
    { token: 'attribute', foreground: '#8250df' },
    { token: 'tag', foreground: '#cf222e' },
    { token: 'delimiter', foreground: '#24292f' },
    { token: 'meta', foreground: '#24292f' },
    { token: 'invalid', foreground: '#cb2431' },
  ],
  colors: {
    'editor.background': '#ffffff',
    'editor.foreground': '#24292f',
    'editor.lineHighlightBackground': '#f6f8fa',
    'editor.lineHighlightBorder': '#d0d7de',
    'editor.selectionBackground': 'rgba(59, 130, 246, 0.3)',
    'editor.inactiveSelectionBackground': 'rgba(59, 130, 246, 0.15)',
    'editorCursor.foreground': '#2563eb',
    'editorWhitespace.foreground': '#d0d7de',
    'editorIndentGuide.background': '#d0d7de',
    'editorIndentGuide.activeBackground': '#8c959f',
    'editorLineNumber.foreground': '#8c959f',
    'editorLineNumber.activeForeground': '#24292f',
    'editorBracketMatch.background': 'rgba(217, 119, 6, 0.5)',
    'editorBracketMatch.border': '#d97706',
    'editor.findMatchBackground': 'rgba(217, 119, 6, 0.3)',
    'editor.findMatchHighlightBackground': 'rgba(217, 119, 6, 0.1)',
    'editor.wordHighlightBackground': 'rgba(59, 130, 246, 0.2)',
    'editor.wordHighlightStrongBackground': 'rgba(59, 130, 246, 0.4)',
    'editor.minimapSliderBackground': '#8c959f',
    'editor.minimapSliderHoverBackground': '#6e7781',
    'editor.minimapSliderActiveBackground': '#57606a',
    'scrollbarSlider.background': '#d0d7de',
    'scrollbarSlider.hoverBackground': '#8c959f',
    'scrollbarSlider.activeBackground': '#6e7781',
    'editorGutter.background': '#ffffff',
    'editorGutter.modifiedBackground': '#d97706',
    'editorGutter.addedBackground': '#22c55e',
    'editorGutter.deletedBackground': '#ef4444',
    'diffEditor.insertedTextBackground': 'rgba(34, 197, 94, 0.2)',
    'diffEditor.removedTextBackground': 'rgba(239, 68, 68, 0.2)',
    'editorError.foreground': '#cb2431',
    'editorWarning.foreground': '#d97706',
    'editorInfo.foreground': '#0969da',
    'editorHint.foreground': '#0a3069',
    'peekViewEditor.background': '#f6f8fa',
    'peekViewResult.background': '#f6f8fa',
    'peekViewTitle.background': '#f6f8fa',
    'editorHoverWidget.background': '#ffffff',
    'editorHoverWidget.border': '#d0d7de',
    'editorSuggestWidget.background': '#ffffff',
    'editorSuggestWidget.border': '#d0d7de',
    'editorSuggestWidget.selectedBackground': '#f6f8fa',
    'editorSuggestWidget.highlightForeground': '#2563eb',
    'editorWidget.background': '#ffffff',
    'editorWidget.border': '#d0d7de',
  },
};

const LANGUAGE_EXTENSIONS: Record<traceSchema.Language, string> = {
  python: 'py',
  javascript: 'js',
  typescript: 'ts',
  cpp: 'cpp',
  java: 'java',
  dart: 'dart',
  go: 'go',
  rust: 'rs',
  c: 'c',
  csharp: 'cs',
};

const LANGUAGE_ALIASES: Record<string, traceSchema.Language> = {
  py: 'python',
  py3: 'python',
  js: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  cpp: 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  h: 'cpp',
  hpp: 'cpp',
  java: 'java',
  dart: 'dart',
  go: 'go',
  rs: 'rust',
  c: 'c',
  cs: 'csharp',
};

export function MonacoEditor({
  value = '',
  language = DEFAULT_LANGUAGE,
  theme = DEFAULT_THEME,
  fontSize = DEFAULT_FONT_SIZE,
  lineNumbers = 'on',
  minimap = true,
  folding = true,
  wordWrap = 'off',
  readOnly = false,
  tabSize = DEFAULT_TAB_SIZE,
  insertSpaces = true,
  autoIndent = 'full',
  bracketPairColorization = true,
  autoClosingBrackets = 'always',
  autoClosingQuotes = 'always',
  formatOnSave = false,
  formatOnPaste = false,
  findWidget = true,
  multiCursorModifier = 'ctrlCmd',
  decorations = [],
  executionLine = null,
  breakpoints = new Map(),
  enableHover = true,
  enableCompletion = true,
  enableCodeLens = false,
  placeholder = 'Start coding...',
  ariaLabel = 'Code editor',
  onChange,
  onCursorPositionChange,
  onSelectionChange,
  onMount,
  onBeforeMount,
  onKeyDown,
  onContextMenu,
  className = '',
  height = '100%',
  width = '100%',
}: MonacoEditorProps) {
  const { monacoInstance, isReady, registerLanguage, registerTheme } = useMonaco();
  const { setContent, setCursorPosition, setSelection, markDirty, markClean, isDirty } = useEditorState();
  const { setDiagnostics } = useDiagnostics();

  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const modelRef = useRef<monaco.editor.ITextModel | null>(null);
  const decorationIdsRef = useRef<string[]>([]);
  const breakpointDecorationIdsRef = useRef<string[]>([]);
  const executionLineDecorationIdRef = useRef<string | null>(null);
  const isComposingRef = useRef(false);
  const [internalTheme, setInternalTheme] = useState(theme);

  const resolvedTheme = useMemo(() => {
    switch (theme) {
      case 'algoverse-dark':
        return 'algoverse-dark';
      case 'algoverse-light':
        return 'algoverse-light';
      default:
        return theme;
    }
  }, [theme]);

  useEffect(() => {
    if (!monacoInstance || !isReady) return;

    registerTheme('algoverse-dark', ALGOVERSE_DARK_THEME);
    registerTheme('algoverse-light', ALGOVERSE_LIGHT_THEME);
  }, [monacoInstance, isReady, registerTheme]);

  useEffect(() => {
    if (!monacoInstance || !isReady) return;

    const langConfig = getLanguageConfiguration(language);
    registerLanguage(language, langConfig);
  }, [monacoInstance, isReady, language, registerLanguage]);

  const handleEditorMount = useCallback((editor: monaco.editor.IStandaloneCodeEditor, monacoLib: typeof monaco) => {
    editorRef.current = editor;
    modelRef.current = editor.getModel();

    if (onBeforeMount) {
      onBeforeMount(monacoLib);
    }

    editor.onDidChangeModelContent((e) => {
      if (!isComposingRef.current && onChange) {
        const newValue = editor.getValue();
        onChange(newValue, e);
        setContent(newValue);
        markDirty();
      }
    });

    editor.onDidChangeCursorPosition((e) => {
      if (onCursorPositionChange) {
        onCursorPositionChange(e.position);
      }
      setCursorPosition(e.position);
    });

    editor.onDidChangeCursorSelection((e) => {
      if (onSelectionChange) {
        onSelectionChange(e.selection);
      }
      setSelection(e.selection);
    });

    editor.onKeyDown((e) => {
      if (onKeyDown) {
        onKeyDown(e);
      }

      handleKeyDown(editor, e, monacoLib);
    });

    editor.onContextMenu((e) => {
      if (onContextMenu) {
        onContextMenu(e);
      }
    });

    editor.onDidCompositionStart(() => {
      isComposingRef.current = true;
    });

    editor.onDidCompositionEnd(() => {
      isComposingRef.current = false;
    });

    if (onMount) {
      onMount(editor, monacoLib);
    }
  }, [onBeforeMount, onChange, onCursorPositionChange, onSelectionChange, onKeyDown, onContextMenu, onMount, setContent, setCursorPosition, setSelection, markDirty]);

  const handleKeyDown = useCallback(
    (editor: monaco.editor.IStandaloneCodeEditor, e: monaco.IKeyboardEvent, monacoLib: typeof monaco) => {
      const key = e.keyCode;
      const ctrlCmd = e.ctrlKey || e.metaKey;
      const shift = e.shiftKey;
      const alt = e.altKey;

      if (ctrlCmd && key === monacoLib.KeyCode.KeyS) {
        e.preventDefault();
        editor.trigger('keyboard', 'editor.action.save', null);
        markClean();
      }

      if (ctrlCmd && key === monacoLib.KeyCode.Slash) {
        e.preventDefault();
        editor.trigger('keyboard', 'editor.action.commentLine', null);
      }

      if (ctrlCmd && shift && key === monacoLib.KeyCode.KeyP) {
        e.preventDefault();
        editor.trigger('keyboard', 'editor.action.quickCommand', null);
      }

      if (key === monacoLib.KeyCode.F1) {
        e.preventDefault();
        editor.trigger('keyboard', 'editor.action.quickCommand', null);
      }

      if (ctrlCmd && key === monacoLib.KeyCode.KeyF) {
        e.preventDefault();
        editor.trigger('keyboard', 'actions.find', null);
      }

      if (ctrlCmd && shift && key === monacoLib.KeyCode.KeyF) {
        e.preventDefault();
        editor.trigger('keyboard', 'editor.action.startFindReplaceAction', null);
      }

      if (ctrlCmd && key === monacoLib.KeyCode.KeyG) {
        e.preventDefault();
        editor.trigger('keyboard', 'editor.action.gotoLine', null);
      }

      if (ctrlCmd && shift && key === monacoLib.KeyCode.KeyO) {
        e.preventDefault();
        editor.trigger('keyboard', 'editor.action.goToSymbol', null);
      }

      if (ctrlCmd && key === monacoLib.KeyCode.KeyP) {
        e.preventDefault();
        editor.trigger('keyboard', 'editor.action.quickOpen', null);
      }

      if (key === monacoLib.KeyCode.F12) {
        e.preventDefault();
        editor.trigger('keyboard', 'editor.action.revealDefinition', null);
      }

      if (ctrlCmd && key === monacoLib.KeyCode.F12) {
        e.preventDefault();
        editor.trigger('keyboard', 'editor.action.peekDefinition', null);
      }

      if (ctrlCmd && shift && key === monacoLib.KeyCode.KeyR) {
        e.preventDefault();
        editor.trigger('keyboard', 'editor.action.formatDocument', null);
      }

      if (ctrlCmd && shift && key === monacoLib.KeyCode.KeyI) {
        e.preventDefault();
        editor.trigger('keyboard', 'editor.action.reindentlines', null);
      }

      if (key === monacoLib.KeyCode.F9) {
        e.preventDefault();
        const position = editor.getPosition();
        if (position) {
          toggleBreakpoint(editor, position.lineNumber);
        }
      }

      if (ctrlCmd && key === monacoLib.KeyCode.F9) {
        e.preventDefault();
        editor.trigger('keyboard', 'editor.debug.action.toggleBreakpoint', null);
      }

      if (key === monacoLib.KeyCode.F5) {
        e.preventDefault();
        editor.trigger('keyboard', 'workbench.action.debug.start', null);
      }

      if (shift && key === monacoLib.KeyCode.F5) {
        e.preventDefault();
        editor.trigger('keyboard', 'workbench.action.debug.stop', null);
      }

      if (key === monacoLib.KeyCode.F10) {
        e.preventDefault();
        editor.trigger('keyboard', 'workbench.action.debug.stepOver', null);
      }

      if (shift && key === monacoLib.KeyCode.F11) {
        e.preventDefault();
        editor.trigger('keyboard', 'workbench.action.debug.stepInto', null);
      }

      if (key === monacoLib.KeyCode.F11) {
        e.preventDefault();
        editor.trigger('keyboard', 'workbench.action.debug.stepOut', null);
      }
    },
    [markClean]
  );

  const toggleBreakpoint = useCallback(
    (editor: monaco.editor.IStandaloneCodeEditor, lineNumber: number) => {
      const model = editor.getModel();
      if (!model) return;

      const breakpoints = model.getBreakpoints?.() || [];
      const hasBreakpoint = breakpoints.some((bp: any) => bp.lineNumber === lineNumber);

      if (hasBreakpoint) {
        model.removeBreakpoints?.([lineNumber]);
      } else {
        model.addBreakpoint?.(lineNumber);
      }
    },
    []
  );

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || !monacoInstance) return;

    editor.updateOptions({
      fontSize,
      lineNumbers,
      minimap: { enabled: minimap },
      folding,
      wordWrap,
      readOnly,
      tabSize,
      insertSpaces,
      autoIndent,
      bracketPairColorization: { enabled: bracketPairColorization },
      autoClosingBrackets,
      autoClosingQuotes,
      formatOnPaste,
      find: { addExtraSpaceOnTop: findWidget },
      multiCursorModifier,
      placeholder,
      scrollBeyondLastLine: false,
      smoothScrolling: true,
      cursorBlinking: 'blink',
      cursorSmoothCaretAnimation: 'on',
      renderLineHighlight: 'all',
      renderWhitespace: 'selection',
      renderControlCharacters: true,
      glyphMargin: true,
      lineDecorationsWidth: 10,
      overviewRulerLanes: 3,
      overviewRulerBorder: false,
      hideCursorInOverviewRuler: false,
      scrollbar: {
        vertical: 'auto',
        horizontal: 'auto',
        useShadows: true,
        verticalHasArrows: false,
        horizontalHasArrows: false,
      },
    });
  }, [
    fontSize,
    lineNumbers,
    minimap,
    folding,
    wordWrap,
    readOnly,
    tabSize,
    insertSpaces,
    autoIndent,
    bracketPairColorization,
    autoClosingBrackets,
    autoClosingQuotes,
    formatOnPaste,
    findWidget,
    multiCursorModifier,
    placeholder,
    monacoInstance,
  ]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || !monacoInstance) return;

    monacoInstance.editor.setTheme(resolvedTheme);
  }, [resolvedTheme, monacoInstance]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || !monacoInstance) return;

    const model = editor.getModel();
    if (!model) return;

    const newDecorations = decorations.map((d) => ({
      range: d.range,
      options: {
        ...d.options,
        className: clsx('monaco-diagnostic-decoration', d.options.className),
        hoverMessage: d.options.hoverMessage
          ? typeof d.options.hoverMessage === 'string'
            ? { value: d.options.hoverMessage }
            : d.options.hoverMessage
          : undefined,
        stickiness: d.options.stickiness ?? monacoInstance.editor.TrackedRangeStickiness.AlwaysGrowsWhenTypingAtEdges,
      },
    }));

    decorationIdsRef.current = editor.deltaDecorations(decorationIdsRef.current, newDecorations);
  }, [decorations, monacoInstance]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || !monacoInstance) return;

    const model = editor.getModel();
    if (!model) return;

    const breakpointDecorations: monaco.editor.IModelDeltaDecoration[] = [];
    breakpoints.forEach((enabled, line) => {
      if (enabled) {
        breakpointDecorations.push({
          range: new monacoInstance.Range(line, 1, line, 1),
          options: {
            glyphMarginClassName: 'breakpoint-glyph',
            glyphMarginHoverMessage: { value: 'Breakpoint' },
            stickiness: monacoInstance.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
          },
        });
      }
    });

    breakpointDecorationIdsRef.current = editor.deltaDecorations(breakpointDecorationIdsRef.current, breakpointDecorations);
  }, [breakpoints, monacoInstance]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || !monacoInstance) return;

    if (executionLineDecorationIdRef.current) {
      editor.deltaDecorations([executionLineDecorationIdRef.current], []);
      executionLineDecorationIdRef.current = null;
    }

    if (executionLine !== null && executionLine > 0) {
      const decorations = editor.deltaDecorations([], [
        {
          range: new monacoInstance.Range(executionLine, 1, executionLine, 1),
          options: {
            className: 'execution-line-highlight',
            isWholeLine: true,
            stickiness: monacoInstance.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
          },
        },
      ]);
      executionLineDecorationIdRef.current = decorations[0];
    }
  }, [executionLine, monacoInstance]);

  const editorOptions = useMemo<monaco.editor.IStandaloneEditorConstructionOptions>(
    () => ({
      value,
      language,
      theme: resolvedTheme,
      fontSize,
      lineNumbers,
      minimap: { enabled: minimap },
      folding,
      wordWrap,
      readOnly,
      tabSize,
      insertSpaces,
      autoIndent,
      bracketPairColorization: { enabled: bracketPairColorization },
      autoClosingBrackets,
      autoClosingQuotes,
      formatOnPaste,
      find: { addExtraSpaceOnTop: findWidget },
      multiCursorModifier,
      placeholder,
      scrollBeyondLastLine: false,
      smoothScrolling: true,
      cursorBlinking: 'blink',
      cursorSmoothCaretAnimation: 'on',
      renderLineHighlight: 'all',
      renderWhitespace: 'selection',
      renderControlCharacters: true,
      glyphMargin: true,
      lineDecorationsWidth: 10,
      overviewRulerLanes: 3,
      overviewRulerBorder: false,
      hideCursorInOverviewRuler: false,
      scrollbar: {
        vertical: 'auto',
        horizontal: 'auto',
        useShadows: true,
        verticalHasArrows: false,
        horizontalHasArrows: false,
      },
      automaticLayout: true,
      renderFinalNewline: true,
      showFoldingControls: 'mouseover',
      foldingStrategy: 'auto',
      foldingHighlight: true,
      matchBrackets: 'always',
      renderIndentGuides: true,
      highlightActiveIndentGuide: true,
      useTabStops: true,
      accessibilitySupport: 'auto',
      ariaLabel,
    }),
    [
      value,
      language,
      resolvedTheme,
      fontSize,
      lineNumbers,
      minimap,
      folding,
      wordWrap,
      readOnly,
      tabSize,
      insertSpaces,
      autoIndent,
      bracketPairColorization,
      autoClosingBrackets,
      autoClosingQuotes,
      formatOnPaste,
      findWidget,
      multiCursorModifier,
      placeholder,
      ariaLabel,
    ]
  );

  const formatDocument = useCallback(() => {
    const editor = editorRef.current;
    if (editor) {
      editor.trigger('keyboard', 'editor.action.formatDocument', null);
    }
  }, []);

  const save = useCallback(() => {
    const editor = editorRef.current;
    if (editor) {
      editor.trigger('keyboard', 'editor.action.save', null);
      markClean();
    }
  }, [markClean]);

  const undo = useCallback(() => {
    const editor = editorRef.current;
    if (editor) {
      editor.trigger('keyboard', 'undo', null);
    }
  }, []);

  const redo = useCallback(() => {
    const editor = editorRef.current;
    if (editor) {
      editor.trigger('keyboard', 'redo', null);
    }
  }, []);

  const goToLine = useCallback((line: number, column = 1) => {
    const editor = editorRef.current;
    if (editor) {
      editor.setPosition({ lineNumber: line, column });
      editor.revealLineInCenter(line);
    }
  }, []);

  const setSelectionRange = useCallback((range: monaco.Range) => {
    const editor = editorRef.current;
    if (editor) {
      editor.setSelection(range);
      editor.revealRangeInCenter(range);
    }
  }, []);

  const getValue = useCallback(() => {
    return editorRef.current?.getValue() ?? '';
  }, []);

  const setValue = useCallback((newValue: string) => {
    const editor = editorRef.current;
    if (editor) {
      editor.setValue(newValue);
      setContent(newValue);
    }
  }, [setContent]);

  const getModel = useCallback(() => {
    return editorRef.current?.getModel() ?? null;
  }, []);

  const getEditor = useCallback(() => {
    return editorRef.current;
  }, []);

  return (
    <Editor
      height={height}
      width={width}
      options={editorOptions}
      onMount={handleEditorMount}
      className={clsx('monaco-editor-container', className)}
    />
  );
}

function getLanguageConfiguration(language: traceSchema.Language): monaco.languages.LanguageConfiguration {
  const baseConfig: monaco.languages.LanguageConfiguration = {
    comments: {
      lineComment: getLineComment(language),
      blockComment: getBlockComment(language),
    },
    brackets: getBrackets(language),
    autoClosingPairs: getAutoClosingPairs(language),
    surroundingPairs: getSurroundingPairs(language),
    folding: {
      markers: getFoldingMarkers(language),
    },
    onEnterRules: getOnEnterRules(language),
    wordPattern: getWordPattern(language),
  };

  return baseConfig;
}

function getLineComment(language: traceSchema.Language): string {
  switch (language) {
    case 'python':
      return '#';
    case 'javascript':
    case 'typescript':
    case 'cpp':
    case 'java':
    case 'dart':
    case 'go':
    case 'rust':
    case 'c':
    case 'csharp':
      return '//';
    default:
      return '#';
  }
}

function getBlockComment(language: traceSchema.Language): [string, string] | undefined {
  switch (language) {
    case 'python':
      return ['"""', '"""'];
    case 'javascript':
    case 'typescript':
    case 'cpp':
    case 'java':
    case 'dart':
    case 'c':
    case 'csharp':
      return ['/*', '*/'];
    case 'go':
      return ['/*', '*/'];
    case 'rust':
      return ['/*', '*/'];
    default:
      return undefined;
  }
}

function getBrackets(language: traceSchema.Language): monaco.languages.LanguageConfiguration['brackets'] {
  const common = [
    ['{', '}'],
    ['[', ']'],
    ['(', ')'],
  ];

  switch (language) {
    case 'python':
      return common;
    case 'html':
      return [...common, ['<', '>']];
    default:
      return common;
  }
}

function getAutoClosingPairs(language: traceSchema.Language): monaco.languages.LanguageConfiguration['autoClosingPairs'] {
  const common = [
    { open: '{', close: '}' },
    { open: '[', close: ']' },
    { open: '(', close: ')' },
    { open: '"', close: '"', notIn: ['string'] },
    { open: "'", close: "'", notIn: ['string', 'comment'] },
    { open: '`', close: '`', notIn: ['string', 'comment'] },
  ];

  switch (language) {
    case 'python':
      return [...common, { open: '"""', close: '"""', notIn: ['string'] }];
    case 'html':
      return [...common, { open: '<', close: '>' }];
    default:
      return common;
  }
}

function getSurroundingPairs(language: traceSchema.Language): monaco.languages.LanguageConfiguration['surroundingPairs'] {
  return [
    { open: '{', close: '}' },
    { open: '[', close: ']' },
    { open: '(', close: ')' },
    { open: '"', close: '"' },
    { open: "'", close: "'" },
    { open: '`', close: '`' },
  ];
}

function getFoldingMarkers(language: traceSchema.Language): monaco.languages.FoldingMarkers | undefined {
  switch (language) {
    case 'python':
      return { start: /^\s*(def|class|if|for|while|try|with|async def)\b.*:$/, end: /^\s*$/ };
    case 'javascript':
    case 'typescript':
    case 'cpp':
    case 'java':
    case 'dart':
    case 'c':
    case 'csharp':
      return { start: /\{\s*$/, end: /^\s*\}$/ };
    case 'go':
      return { start: /\{\s*$/, end: /^\s*\}$/ };
    case 'rust':
      return { start: /\{\s*$/, end: /^\s*\}$/ };
    default:
      return undefined;
  }
}

function getOnEnterRules(language: traceSchema.Language): monaco.languages.OnEnterRule[] {
  switch (language) {
    case 'python':
      return [
        { beforeText: /^\s*(def|class|if|elif|else|for|while|try|except|finally|with|async def|async for|async with)\b.*:\s*$/, action: { indentAction: monaco.languages.IndentAction.Indent } },
        { beforeText: /^\s*(return|break|continue|raise|pass)\b/, action: { indentAction: monaco.languages.IndentAction.None } },
      ];
    default:
      return [];
  }
}

function getWordPattern(language: traceSchema.Language): RegExp {
  switch (language) {
    case 'python':
      return /(-?\d*\.\d\w*)|([^\`\~\!\@\#\%\^\&\*\(\)\-\=\+\[\{\]\}\\\|\;\:\'\"\,\.\<\>\/\?\s]+)/g;
    default:
      return /(-?\d*\.\d\w*)|([^\`\~\!\@\#\%\^\&\*\(\)\-\=\+\[\{\]\}\\\|\;\:\'\"\,\.\<\>\/\?\s]+)/g;
  }
}

export { ALGOVERSE_DARK_THEME, ALGOVERSE_LIGHT_THEME, LANGUAGE_EXTENSIONS, LANGUAGE_ALIASES };
export type { MonacoEditorProps };