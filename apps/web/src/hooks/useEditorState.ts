import { useState, useCallback, useRef, useEffect } from "react";
import * as monaco from "monaco-editor";
import * as traceSchema from "@algoverse/trace-schema";

interface EditorState {
  content: string;
  cursorPosition: monaco.Position | null;
  selection: monaco.Selection | null;
  isDirty: boolean;
  language: traceSchema.Language;
  fontSize: number;
  theme: string;
  wordWrap: boolean;
  minimap: boolean;
  lineNumbers: "on" | "off" | "relative" | "interval";
  tabSize: number;
  insertSpaces: boolean;
}

interface EditorActions {
  setContent: (content: string) => void;
  setCursorPosition: (position: monaco.Position | null) => void;
  setSelection: (selection: monaco.Selection | null) => void;
  markDirty: () => void;
  markClean: () => void;
  setLanguage: (language: traceSchema.Language) => void;
  setFontSize: (size: number) => void;
  setTheme: (theme: string) => void;
  toggleWordWrap: () => void;
  toggleMinimap: () => void;
  setLineNumbers: (mode: "on" | "off" | "relative" | "interval") => void;
  setTabSize: (size: number) => void;
  toggleInsertSpaces: () => void;
}

const initialState: EditorState = {
  content: "",
  cursorPosition: null,
  selection: null,
  isDirty: false,
  language: "python",
  fontSize: 14,
  theme: "algoverse-dark",
  wordWrap: false,
  minimap: true,
  lineNumbers: "on",
  tabSize: 2,
  insertSpaces: true,
};

export function useEditorState(): EditorState & EditorActions {
  const [state, setState] = useState<EditorState>(initialState);
  const contentRef = useRef(initialState.content);

  const setContent = useCallback((content: string) => {
    contentRef.current = content;
    setState((prev) => ({ ...prev, content, isDirty: true }));
  }, []);

  const setCursorPosition = useCallback((position: monaco.Position | null) => {
    setState((prev) => ({ ...prev, cursorPosition: position }));
  }, []);

  const setSelection = useCallback((selection: monaco.Selection | null) => {
    setState((prev) => ({ ...prev, selection }));
  }, []);

  const markDirty = useCallback(() => {
    setState((prev) => ({ ...prev, isDirty: true }));
  }, []);

  const markClean = useCallback(() => {
    setState((prev) => ({ ...prev, isDirty: false }));
  }, []);

  const setLanguage = useCallback((language: traceSchema.Language) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const setFontSize = useCallback((fontSize: number) => {
    setState((prev) => ({ ...prev, fontSize }));
  }, []);

  const setTheme = useCallback((theme: string) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const toggleWordWrap = useCallback(() => {
    setState((prev) => ({ ...prev, wordWrap: !prev.wordWrap }));
  }, []);

  const toggleMinimap = useCallback(() => {
    setState((prev) => ({ ...prev, minimap: !prev.minimap }));
  }, []);

  const setLineNumbers = useCallback((lineNumbers: "on" | "off" | "relative" | "interval") => {
    setState((prev) => ({ ...prev, lineNumbers }));
  }, []);

  const setTabSize = useCallback((tabSize: number) => {
    setState((prev) => ({ ...prev, tabSize }));
  }, []);

  const toggleInsertSpaces = useCallback(() => {
    setState((prev) => ({ ...prev, insertSpaces: !prev.insertSpaces }));
  }, []);

  return {
    ...state,
    setContent,
    setCursorPosition,
    setSelection,
    markDirty,
    markClean,
    setLanguage,
    setFontSize,
    setTheme,
    toggleWordWrap,
    toggleMinimap,
    setLineNumbers,
    setTabSize,
    toggleInsertSpaces,
  };
}