import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

interface UIState {
  theme: "light" | "dark" | "system";
  resolvedTheme: "light" | "dark";
  leftSidebarOpen: boolean;
  rightSidebarOpen: boolean;
  bottomPanelOpen: boolean;
  leftSidebarTab: "explorer" | "catalogue" | "problems" | "bookmarks";
  rightSidebarTab: "visualization" | "variables" | "memory" | "callstack" | "mentor";
  bottomPanelTab: "console" | "problems" | "tests" | "timeline";
  editorFullscreen: boolean;
  visualizationFullscreen: boolean;
  commandPaletteOpen: boolean;
  quickOpenOpen: boolean;
  settingsOpen: boolean;
  sidebarWidths: {
    left: number;
    right: number;
  };
  bottomPanelHeight: number;
}

interface UIActions {
  setTheme: (theme: "light" | "dark" | "system") => void;
  setResolvedTheme: (theme: "light" | "dark") => void;
  toggleLeftSidebar: () => void;
  setLeftSidebarOpen: (open: boolean) => void;
  toggleRightSidebar: () => void;
  setRightSidebarOpen: (open: boolean) => void;
  toggleBottomPanel: () => void;
  setBottomPanelOpen: (open: boolean) => void;
  setLeftSidebarTab: (tab: UIState["leftSidebarTab"]) => void;
  setRightSidebarTab: (tab: UIState["rightSidebarTab"]) => void;
  setBottomPanelTab: (tab: UIState["bottomPanelTab"]) => void;
  toggleEditorFullscreen: () => void;
  setEditorFullscreen: (fullscreen: boolean) => void;
  toggleVisualizationFullscreen: () => void;
  setVisualizationFullscreen: (fullscreen: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setQuickOpenOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setLeftSidebarWidth: (width: number) => void;
  setRightSidebarWidth: (width: number) => void;
  setBottomPanelHeight: (height: number) => void;
  resetLayout: () => void;
}

const defaultState: UIState = {
  theme: "system",
  resolvedTheme: "dark",
  leftSidebarOpen: true,
  rightSidebarOpen: true,
  bottomPanelOpen: true,
  leftSidebarTab: "explorer",
  rightSidebarTab: "visualization",
  bottomPanelTab: "console",
  editorFullscreen: false,
  visualizationFullscreen: false,
  commandPaletteOpen: false,
  quickOpenOpen: false,
  settingsOpen: false,
  sidebarWidths: {
    left: 280,
    right: 320,
  },
  bottomPanelHeight: 200,
};

export const useUIStore = create<UIState & UIActions>()(
  persist(
    immer((set) => ({
      ...defaultState,

      setTheme: (theme) => {
        set((state) => {
          state.theme = theme;
        });
      },

      setResolvedTheme: (resolvedTheme) => {
        set((state) => {
          state.resolvedTheme = resolvedTheme;
        });
      },

      toggleLeftSidebar: () => {
        set((state) => {
          state.leftSidebarOpen = !state.leftSidebarOpen;
        });
      },

      setLeftSidebarOpen: (open) => {
        set((state) => {
          state.leftSidebarOpen = open;
        });
      },

      toggleRightSidebar: () => {
        set((state) => {
          state.rightSidebarOpen = !state.rightSidebarOpen;
        });
      },

      setRightSidebarOpen: (open) => {
        set((state) => {
          state.rightSidebarOpen = open;
        });
      },

      toggleBottomPanel: () => {
        set((state) => {
          state.bottomPanelOpen = !state.bottomPanelOpen;
        });
      },

      setBottomPanelOpen: (open) => {
        set((state) => {
          state.bottomPanelOpen = open;
        });
      },

      setLeftSidebarTab: (tab) => {
        set((state) => {
          state.leftSidebarTab = tab;
        });
      },

      setRightSidebarTab: (tab) => {
        set((state) => {
          state.rightSidebarTab = tab;
        });
      },

      setBottomPanelTab: (tab) => {
        set((state) => {
          state.bottomPanelTab = tab;
        });
      },

      toggleEditorFullscreen: () => {
        set((state) => {
          state.editorFullscreen = !state.editorFullscreen;
          if (state.editorFullscreen) {
            state.visualizationFullscreen = false;
          }
        });
      },

      setEditorFullscreen: (fullscreen) => {
        set((state) => {
          state.editorFullscreen = fullscreen;
          if (fullscreen) {
            state.visualizationFullscreen = false;
          }
        });
      },

      toggleVisualizationFullscreen: () => {
        set((state) => {
          state.visualizationFullscreen = !state.visualizationFullscreen;
          if (state.visualizationFullscreen) {
            state.editorFullscreen = false;
          }
        });
      },

      setVisualizationFullscreen: (fullscreen) => {
        set((state) => {
          state.visualizationFullscreen = fullscreen;
          if (fullscreen) {
            state.editorFullscreen = false;
          }
        });
      },

      setCommandPaletteOpen: (open) => {
        set((state) => {
          state.commandPaletteOpen = open;
        });
      },

      setQuickOpenOpen: (open) => {
        set((state) => {
          state.quickOpenOpen = open;
        });
      },

      setSettingsOpen: (open) => {
        set((state) => {
          state.settingsOpen = open;
        });
      },

      setLeftSidebarWidth: (width) => {
        set((state) => {
          state.sidebarWidths.left = Math.max(200, Math.min(600, width));
        });
      },

      setRightSidebarWidth: (width) => {
        set((state) => {
          state.sidebarWidths.right = Math.max(200, Math.min(600, width));
        });
      },

      setBottomPanelHeight: (height) => {
        set((state) => {
          state.bottomPanelHeight = Math.max(100, Math.min(600, height));
        });
      },

      resetLayout: () => {
        set((state) => {
          Object.assign(state, defaultState);
        });
      },
    })),
    {
      name: "ui-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        theme: state.theme,
        leftSidebarOpen: state.leftSidebarOpen,
        rightSidebarOpen: state.rightSidebarOpen,
        bottomPanelOpen: state.bottomPanelOpen,
        leftSidebarTab: state.leftSidebarTab,
        rightSidebarTab: state.rightSidebarTab,
        bottomPanelTab: state.bottomPanelTab,
        sidebarWidths: state.sidebarWidths,
        bottomPanelHeight: state.bottomPanelHeight,
      }),
    }
  )
);