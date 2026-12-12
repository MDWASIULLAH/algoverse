interface StorageDraft {
  filePath: string;
  content: string;
  timestamp: number;
  language: string;
}

interface StoragePreferences {
  theme: string;
  fontSize: number;
  wordWrap: boolean;
  minimap: boolean;
  lineNumbers: string;
  tabSize: number;
  insertSpaces: boolean;
  autoSave: boolean;
  formatOnSave: boolean;
  bracketPairColorization: boolean;
  sidebarWidths: { left: number; right: number };
  bottomPanelHeight: number;
  leftSidebarTab: string;
  rightSidebarTab: string;
  bottomPanelTab: string;
}

const STORAGE_KEYS = {
  DRAFTS: "algoverse_drafts",
  PREFERENCES: "algoverse_preferences",
  RECENT_FILES: "algoverse_recent_files",
  OPEN_TABS: "algoverse_open_tabs",
} as const;

export function saveDraft(filePath: string, content: string, language: string): void {
  try {
    const drafts = getDrafts();
    const existingIndex = drafts.findIndex((d) => d.filePath === filePath);
    const draft: StorageDraft = { filePath, content, timestamp: Date.now(), language };

    if (existingIndex >= 0) {
      drafts[existingIndex] = draft;
    } else {
      drafts.unshift(draft);
    }

    if (drafts.length > 50) drafts.length = 50;
    localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(drafts));
  } catch (err) {
    console.error("Failed to save draft:", err);
  }
}

export function getDraft(filePath: string): StorageDraft | null {
  try {
    const drafts = getDrafts();
    return drafts.find((d) => d.filePath === filePath) || null;
  } catch {
    return null;
  }
}

export function getDrafts(): StorageDraft[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.DRAFTS);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function deleteDraft(filePath: string): void {
  try {
    const drafts = getDrafts().filter((d) => d.filePath !== filePath);
    localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(drafts));
  } catch (err) {
    console.error("Failed to delete draft:", err);
  }
}

export function clearDrafts(): void {
  localStorage.removeItem(STORAGE_KEYS.DRAFTS);
}

export function savePreferences(preferences: Partial<StoragePreferences>): void {
  try {
    const current = getPreferences();
    const updated = { ...current, ...preferences };
    localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(updated));
  } catch (err) {
    console.error("Failed to save preferences:", err);
  }
}

export function getPreferences(): StoragePreferences {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
    const defaults: StoragePreferences = {
      theme: "algoverse-dark",
      fontSize: 14,
      wordWrap: false,
      minimap: true,
      lineNumbers: "on",
      tabSize: 2,
      insertSpaces: true,
      autoSave: true,
      formatOnSave: false,
      bracketPairColorization: true,
      sidebarWidths: { left: 280, right: 320 },
      bottomPanelHeight: 200,
      leftSidebarTab: "explorer",
      rightSidebarTab: "visualization",
      bottomPanelTab: "console",
    };
    return stored ? { ...defaults, ...JSON.parse(stored) } : defaults;
  } catch {
    return {
      theme: "algoverse-dark",
      fontSize: 14,
      wordWrap: false,
      minimap: true,
      lineNumbers: "on",
      tabSize: 2,
      insertSpaces: true,
      autoSave: true,
      formatOnSave: false,
      bracketPairColorization: true,
      sidebarWidths: { left: 280, right: 320 },
      bottomPanelHeight: 200,
      leftSidebarTab: "explorer",
      rightSidebarTab: "visualization",
      bottomPanelTab: "console",
    };
  }
}

export function addRecentFile(filePath: string): void {
  try {
    const recent = getRecentFiles();
    const filtered = recent.filter((f) => f !== filePath);
    filtered.unshift(filePath);
    if (filtered.length > 20) filtered.length = 20;
    localStorage.setItem(STORAGE_KEYS.RECENT_FILES, JSON.stringify(filtered));
  } catch (err) {
    console.error("Failed to add recent file:", err);
  }
}

export function getRecentFiles(): string[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.RECENT_FILES);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function clearRecentFiles(): void {
  localStorage.removeItem(STORAGE_KEYS.RECENT_FILES);
}

export function saveOpenTabs(tabs: Array<{ filePath: string; cursorPosition?: { line: number; column: number }; scrollPosition?: { top: number; left: number } }>): void {
  try {
    localStorage.setItem(STORAGE_KEYS.OPEN_TABS, JSON.stringify(tabs));
  } catch (err) {
    console.error("Failed to save open tabs:", err);
  }
}

export function getOpenTabs(): Array<{ filePath: string; cursorPosition?: { line: number; column: number }; scrollPosition?: { top: number; left: number } }> {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.OPEN_TABS);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function clearOpenTabs(): void {
  localStorage.removeItem(STORAGE_KEYS.OPEN_TABS);
}

export function exportAllData(): string {
  return JSON.stringify({
    drafts: getDrafts(),
    preferences: getPreferences(),
    recentFiles: getRecentFiles(),
    openTabs: getOpenTabs(),
  }, null, 2);
}

export function importAllData(json: string): void {
  try {
    const data = JSON.parse(json);
    if (data.drafts) localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(data.drafts));
    if (data.preferences) localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(data.preferences));
    if (data.recentFiles) localStorage.setItem(STORAGE_KEYS.RECENT_FILES, JSON.stringify(data.recentFiles));
    if (data.openTabs) localStorage.setItem(STORAGE_KEYS.OPEN_TABS, JSON.stringify(data.openTabs));
  } catch (err) {
    console.error("Failed to import data:", err);
    throw err;
  }
}

export function clearAllData(): void {
  Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
}