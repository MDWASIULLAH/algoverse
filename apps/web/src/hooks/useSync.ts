import { useCallback, useEffect, useRef } from 'react';
import { useSyncStore } from '../stores/syncStore';
import { apiClient } from '../stores/apiClient';
import type { ProjectFile } from '@algoverse/api-client-typescript';

interface Changeset {
  id: string;
  projectId: string;
  baseRevision: string;
  operations: Array<{
    op: 'create' | 'update' | 'delete' | 'move';
    path: string;
    value?: any;
    oldValue?: any;
    revisionId: string;
  }>;
  timestamp: string;
  clientId: string;
}

interface SyncResult {
  currentRevision: string;
  changesets: Changeset[];
  conflicts: Array<{
    id: string;
    projectId: string;
    path: string;
    localChangeset: Changeset;
    remoteChangeset: Changeset;
    conflictType: string;
    createdAt: string;
  }>;
  snapshot?: any;
}

export function useSync(projectId: string | null) {
  const {
    pendingChanges,
    conflicts,
    lastSync,
    syncStatus,
    isSyncing,
    addPendingChange,
    removePendingChange,
    clearPendingChanges,
    getPendingChanges,
    addConflict,
    resolveConflict: storeResolveConflict,
    getConflicts,
    setLastSync,
    setSyncStatus,
    setSyncing,
    isSyncingProject,
  } = useSyncStore();

  const clientIdRef = useRef<string>(() => {
    let id = localStorage.getItem('sync-client-id');
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem('sync-client-id', id);
    }
    return id;
  })();

  const sync = useCallback(async (): Promise<SyncResult | null> => {
    if (!projectId) return null;
    if (isSyncingProject(projectId)) return null;

    setSyncing(projectId, true);
    const pending = getPendingChanges(projectId);
    const lastKnownRevision = String(lastSync || '0');

    // Convert pending changes to changesets
    const changesets: Changeset[] = pending.map((change) => ({
      id: change.id,
      projectId: change.projectId,
      baseRevision: change.revision,
      operations: [{
        op: change.operation,
        path: change.filePath,
        value: change.content ? { content: change.content } : undefined,
        revisionId: change.revision,
      }],
      timestamp: new Date(change.timestamp).toISOString(),
      clientId: clientIdRef.current,
    }));

    try {
      const result = await apiClient.syncProject(projectId, {
        clientId: clientIdRef.current,
        lastKnownRevision,
        changesets,
      });

      // Handle conflicts
      if (result.conflicts.length > 0) {
        for (const conflict of result.conflicts) {
          addConflict(projectId, {
            id: conflict.id,
            projectId: conflict.projectId,
            filePath: conflict.path,
            localContent: JSON.stringify(conflict.localChangeset),
            remoteContent: JSON.stringify(conflict.remoteChangeset),
            conflictType: conflict.conflictType as any,
            timestamp: Date.now(),
          });
        }
      }

      // Clear applied pending changes
      clearPendingChanges(projectId);

      // Update last sync
      setLastSync(projectId, Date.now());
      setSyncStatus(projectId, {
        isOnline: true,
        pendingCount: 0,
        conflictCount: result.conflicts.length,
      });

      return result;
    } catch (error) {
      setSyncStatus(projectId, {
        isOnline: false,
        pendingCount: pending.length,
        conflictCount: getConflicts(projectId).length,
        lastError: error instanceof Error ? error.message : 'Sync failed',
      });
      throw error;
    } finally {
      setSyncing(projectId, false);
    }
  }, [projectId, isSyncingProject, getPendingChanges, lastSync, addConflict, clearPendingChanges, setLastSync, setSyncStatus, setSyncing, getConflicts]);

  const resolveConflict = useCallback(async (
    conflictId: string,
    resolution: 'local' | 'remote' | 'merged',
    mergedContent?: string
  ) => {
    if (!projectId) return;

    try {
      await apiClient.resolveConflict(conflictId, { resolution, mergedChangeset: mergedContent ? JSON.parse(mergedContent) : undefined });
      storeResolveConflict(projectId, conflictId, resolution, mergedContent);
    } catch (error) {
      throw error;
    }
  }, [projectId, storeResolveConflict]);

  const pushChange = useCallback((
    filePath: string,
    operation: 'create' | 'update' | 'delete',
    content?: string,
    revision: string = '0'
  ) => {
    if (!projectId) return;

    const change = {
      id: crypto.randomUUID(),
      projectId,
      filePath,
      operation,
      content,
      timestamp: Date.now(),
      revision,
    };
    addPendingChange(projectId, change);
  }, [projectId, addPendingChange]);

  const getSyncStatusInfo = useCallback(() => {
    if (!projectId) return null;
    return syncStatus.get(projectId) || null;
  }, [projectId, syncStatus]);

  // Auto-sync on pending changes
  useEffect(() => {
    if (!projectId) return;
    const pending = getPendingChanges(projectId);
    if (pending.length > 0 && !isSyncingProject(projectId)) {
      const timer = setTimeout(() => {
        sync().catch(console.error);
      }, 2000); // Debounce
      return () => clearTimeout(timer);
    }
  }, [projectId, pendingChanges, isSyncingProject, sync]);

  return {
    sync,
    pushChange,
    resolveConflict,
    getSyncStatus: getSyncStatusInfo,
    pendingChanges: getPendingChanges(projectId || ''),
    conflicts: getConflicts(projectId || ''),
    isSyncing: isSyncingProject(projectId || ''),
    lastSync: lastSync.get(projectId || '') || null,
  };
}