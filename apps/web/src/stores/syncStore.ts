import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { ProjectFile } from '@algoverse/api-client-typescript';

interface PendingChange {
  id: string;
  projectId: string;
  filePath: string;
  operation: 'create' | 'update' | 'delete';
  content?: string;
  timestamp: number;
  revision: string;
}

interface SyncConflict {
  id: string;
  projectId: string;
  filePath: string;
  localContent: string;
  remoteContent: string;
  conflictType: 'content' | 'delete_modify' | 'move_modify' | 'create_create';
  timestamp: number;
  resolution?: 'local' | 'remote' | 'merged';
  mergedContent?: string;
}

interface SyncState {
  pendingChanges: Map<string, PendingChange[]>;
  conflicts: Map<string, SyncConflict[]>;
  lastSync: Map<string, number>;
  syncStatus: Map<string, { isOnline: boolean; pendingCount: number; conflictCount: number; lastError?: string }>;
  isSyncing: Map<string, boolean>;

  addPendingChange: (projectId: string, change: PendingChange) => void;
  removePendingChange: (projectId: string, changeId: string) => void;
  clearPendingChanges: (projectId: string) => void;
  getPendingChanges: (projectId: string) => PendingChange[];

  addConflict: (projectId: string, conflict: SyncConflict) => void;
  resolveConflict: (projectId: string, conflictId: string, resolution: 'local' | 'remote' | 'merged', mergedContent?: string) => void;
  getConflicts: (projectId: string) => SyncConflict[];

  setLastSync: (projectId: string, timestamp: number) => void;
  getLastSync: (projectId: string) => number | null;

  setSyncStatus: (projectId: string, status: { isOnline: boolean; pendingCount: number; conflictCount: number; lastError?: string }) => void;
  getSyncStatus: (projectId: string) => { isOnline: boolean; pendingCount: number; conflictCount: number; lastError?: string } | null;

  setSyncing: (projectId: string, isSyncing: boolean) => void;
  isSyncingProject: (projectId: string) => boolean;
}

export const useSyncStore = create<SyncState>()(
  persist(
    (set, get) => ({
      pendingChanges: new Map(),
      conflicts: new Map(),
      lastSync: new Map(),
      syncStatus: new Map(),
      isSyncing: new Map(),

      addPendingChange: (projectId: string, change: PendingChange) => {
        set((state) => {
          const newPending = new Map(state.pendingChanges);
          const projectChanges = newPending.get(projectId) || [];
          newPending.set(projectId, [...projectChanges, change]);
          return { pendingChanges: newPending };
        });
      },

      removePendingChange: (projectId: string, changeId: string) => {
        set((state) => {
          const newPending = new Map(state.pendingChanges);
          const projectChanges = newPending.get(projectId) || [];
          newPending.set(projectId, projectChanges.filter((c) => c.id !== changeId));
          return { pendingChanges: newPending };
        });
      },

      clearPendingChanges: (projectId: string) => {
        set((state) => {
          const newPending = new Map(state.pendingChanges);
          newPending.delete(projectId);
          return { pendingChanges: newPending };
        });
      },

      getPendingChanges: (projectId: string) => {
        return get().pendingChanges.get(projectId) || [];
      },

      addConflict: (projectId: string, conflict: SyncConflict) => {
        set((state) => {
          const newConflicts = new Map(state.conflicts);
          const projectConflicts = newConflicts.get(projectId) || [];
          newConflicts.set(projectId, [...projectConflicts, conflict]);
          return { conflicts: newConflicts };
        });
      },

      resolveConflict: (projectId: string, conflictId: string, resolution: 'local' | 'remote' | 'merged', mergedContent?: string) => {
        set((state) => {
          const newConflicts = new Map(state.conflicts);
          const projectConflicts = newConflicts.get(projectId) || [];
          newConflicts.set(projectId, projectConflicts.map((c) =>
            c.id === conflictId ? { ...c, resolution, mergedContent } : c
          ));
          return { conflicts: newConflicts };
        });
      },

      getConflicts: (projectId: string) => {
        return get().conflicts.get(projectId) || [];
      },

      setLastSync: (projectId: string, timestamp: number) => {
        set((state) => {
          const newLastSync = new Map(state.lastSync);
          newLastSync.set(projectId, timestamp);
          return { lastSync: newLastSync };
        });
      },

      getLastSync: (projectId: string) => {
        return get().lastSync.get(projectId) || null;
      },

      setSyncStatus: (projectId: string, status: { isOnline: boolean; pendingCount: number; conflictCount: number; lastError?: string }) => {
        set((state) => {
          const newStatus = new Map(state.syncStatus);
          newStatus.set(projectId, status);
          return { syncStatus: newStatus };
        });
      },

      getSyncStatus: (projectId: string) => {
        return get().syncStatus.get(projectId) || null;
      },

      setSyncing: (projectId: string, isSyncing: boolean) => {
        set((state) => {
          const newSyncing = new Map(state.isSyncing);
          newSyncing.set(projectId, isSyncing);
          return { isSyncing: newSyncing };
        });
      },

      isSyncingProject: (projectId: string) => {
        return get().isSyncing.get(projectId) || false;
      },
    }),
    {
      name: 'sync-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        lastSync: Object.fromEntries(state.lastSync),
        syncStatus: Object.fromEntries(state.syncStatus),
      }),
    }
  )
);