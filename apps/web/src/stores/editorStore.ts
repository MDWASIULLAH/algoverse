import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import * as traceSchema from "@algoverse/trace-schema";
import * as monaco from "monaco-editor";

interface OpenFile {
  id: string;
  path: string;
  name: string;
  language: traceSchema.Language;
  content: string;
  isDirty: boolean;
  cursorPosition?: monaco.Position;
  selection?: monaco.Selection;
  scrollTop?: number;
  scrollLeft?: number;
}

interface EditorState {
  openFiles: OpenFile[];
  activeFileId: string | null;
  layout: {
    leftSidebarWidth: number;
    rightSidebarWidth: number;
    bottomPanelHeight: number;
    leftSidebarCollapsed: boolean;
    rightSidebarCollapsed: boolean;
    bottomPanelCollapsed: boolean;
    editorFullscreen: boolean;
    visualizationFullscreen: boolean;
  };
  preferences: {
    fontSize: number;
    theme: string;
    wordWrap: boolean;
    minimap: boolean;
    lineNumbers: "on" | "off" | "relative" | "interval";
    tabSize: number;
    insertSpaces: boolean;
    autoSave: boolean;
    formatOnSave: boolean;
    bracketPairColorization: boolean;
  };
}

interface EditorActions {
  addFile: (file: Omit<OpenFile, "id">) => string;
  removeFile: (fileId: string) => void;
  setActiveFile: (fileId: string | null) => void;
  updateFile: (fileId: string, updates: Partial<OpenFile>) => void;
  updateFileContent: (fileId: string, content: string) => void;
  updateFileCursor: (fileId: string, position: monaco.Position) => void;
  updateFileSelection: (fileId: string, selection: monaco.Selection) => void;
  updateFileScroll: (fileId: string, scrollTop: number, scrollLeft: number) => void;
  markFileDirty: (fileId: string, isDirty: boolean) => void;
  reorderFiles: (fromIndex: number, toIndex: number) => void;
  closeAllFiles: () => void;
  closeOtherFiles: (keepFileId: string) => void;
  setLayout: (layout: Partial<EditorState["layout"]>) => void;
  setPreferences: (preferences: Partial<EditorState["preferences"]>) => void;
  resetLayout: () => void;
}

const defaultLayout = {
  leftSidebarWidth: 280,
  rightSidebarWidth: 320,
  bottomPanelHeight: 200,
  leftSidebarCollapsed: false,
  rightSidebarCollapsed: false,
  bottomPanelCollapsed: false,
  editorFullscreen: false,
  visualizationFullscreen: false,
};

const defaultPreferences = {
  fontSize: 14,
  theme: "algoverse-dark",
  wordWrap: false,
  minimap: true,
  lineNumbers: "on" as const,
  tabSize: 2,
  insertSpaces: true,
  autoSave: true,
  formatOnSave: false,
  bracketPairColorization: true,
};

export const useEditorStore = create<EditorState & EditorActions>()(
  persist(
    immer((set) => ({
      openFiles: [],
      activeFileId: null,
      layout: defaultLayout,
      preferences: defaultPreferences,

      addFile: (file) => {
        const id = crypto.randomUUID();
        set((state) => {
          state.openFiles.push({ ...file, id });
          state.activeFileId = id;
        });
        return id;
      },

      removeFile: (fileId) => {
        set((state) => {
          const index = state.openFiles.findIndex((f) => f.id === fileId);
          if (index !== -1) {
            state.openFiles.splice(index, 1);
            if (state.activeFileId === fileId) {
              state.activeFileId = state.openFiles[index]?.id ?? state.openFiles[index - 1]?.id ?? null;
            }
          }
        });
      },

      setActiveFile: (fileId) => {
        set((state) => {
          state.activeFileId = fileId;
        });
      },

      updateFile: (fileId, updates) => {
        set((state) => {
          const file = state.openFiles.find((f) => f.id === fileId);
          if (file) {
            Object.assign(file, updates);
          }
        });
      },

      updateFileContent: (fileId, content) => {
        set((state) => {
          const file = state.openFiles.find((f) => f.id === fileId);
          if (file) {
            file.content = content;
            file.isDirty = true;
          }
        });
      },

      updateFileCursor: (fileId, position) => {
        set((state) => {
          const file = state.openFiles.find((f) => f.id === fileId);
          if (file) {
            file.cursorPosition = position;
          }
        });
      },

      updateFileSelection: (fileId, selection) => {
        set((state) => {
          const file = state.openFiles.find((f) => f.id === fileId);
          if (file) {
            file.selection = selection;
          }
        });
      },

      updateFileScroll: (fileId, scrollTop, scrollLeft) => {
        set((state) => {
          const file = state.openFiles.find((f) => f.id === fileId);
          if (file) {
            file.scrollTop = scrollTop;
            file.scrollLeft = scrollLeft;
          }
        });
      },

      markFileDirty: (fileId, isDirty) => {
        set((state) => {
          const file = state.openFiles.find((f) => f.id === fileId);
          if (file) {
            file.isDirty = isDirty;
          }
        });
      },

      reorderFiles: (fromIndex, toIndex) => {
        set((state) => {
          const [removed] = state.openFiles.splice(fromIndex, 1);
          state.openFiles.splice(toIndex, 0, removed);
        });
      },

      closeAllFiles: () => {
        set((state) => {
          state.openFiles = [];
          state.activeFileId = null;
        });
      },

      closeOtherFiles: (keepFileId) => {
        set((state) => {
          state.openFiles = state.openFiles.filter((f) => f.id === keepFileId);
          if (state.activeFileId !== keepFileId) {
            state.activeFileId = keepFileId;
          }
        });
      },

      setLayout: (layout) => {
        set((state) => {
          Object.assign(state.layout, layout);
        });
      },

      setPreferences: (preferences) => {
        set((state) => {
          Object.assign(state.preferences, preferences);
        });
      },

      resetLayout: () => {
        set((state) => {
          state.layout = defaultLayout;
        });
      },
    })),
    {
      name: "editor-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        layout: state.layout,
        preferences: state.preferences,
      }),
    }
  )
);