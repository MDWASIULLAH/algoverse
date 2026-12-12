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

interface Conflict {
  id: string;
  projectId: string;
  path: string;
  localChangeset: Changeset;
  remoteChangeset: Changeset;
  conflictType: 'content' | 'delete_modify' | 'move_modify' | 'create_create';
  createdAt: string;
}

interface SyncResult {
  projectId: string;
  currentRevision: string;
  changesets: Changeset[];
  conflicts: Conflict[];
  snapshot?: any;
}

class SyncClient {
  private clientId: string;
  private pendingSyncs: Map<string, Promise<SyncResult>> = new Map();

  constructor() {
    this.clientId = this.getOrCreateClientId();
  }

  private getOrCreateClientId(): string {
    let id = localStorage.getItem('sync-client-id');
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem('sync-client-id', id);
    }
    return id;
  }

  async syncProject(
    projectId: string,
    lastKnownRevision: string,
    changesets: Changeset[]
  ): Promise<SyncResult> {
    const key = `${projectId}-${lastKnownRevision}`;

    // Deduplicate simultaneous syncs
    if (this.pendingSyncs.has(key)) {
      return this.pendingSyncs.get(key)!;
    }

    const promise = apiClient.post<SyncResult>('/sync/sync', {
      projectId,
      clientId: this.clientId,
      lastKnownRevision,
      changesets,
    });

    this.pendingSyncs.set(key, promise);

    try {
      return await promise;
    } finally {
      this.pendingSyncs.delete(key);
    }
  }

  async getSnapshot(projectId: string): Promise<any> {
    return apiClient.get(`/sync/snapshot?projectId=${encodeURIComponent(projectId)}`);
  }

  async getSyncStatus(projectId: string) {
    return apiClient.get(`/sync/status?projectId=${encodeURIComponent(projectId)}`);
  }

  async resolveConflict(
    conflictId: string,
    resolution: 'local' | 'remote' | 'merged',
    mergedChangeset?: Changeset
  ): Promise<{ success: boolean; revision: string }> {
    return apiClient.post('/sync/conflicts', {
      conflictId,
      resolution,
      mergedChangeset,
    });
  }

  async getRevisions(projectId: string, sinceRevision?: string, limit: number = 100) {
    const params = new URLSearchParams();
    if (sinceRevision) params.append('sinceRevision', sinceRevision);
    params.append('limit', String(limit));
    return apiClient.get(`/sync/revisions?projectId=${encodeURIComponent(projectId)}&${params}`);
  }

  // Conflict resolution helpers
  static mergeText(local: string, remote: string, base: string): string {
    // Simple three-way merge for text files
    // In production, use a proper diff/patch library like diff-match-patch
    if (local === base) return remote;
    if (remote === base) return local;

    // Conflict - return both with markers
    return `<<<<<<< LOCAL\n${local}\n=======\n${remote}\n>>>>>>> REMOTE`;
  }

  static createChangeset(
    projectId: string,
    baseRevision: string,
    operations: Changeset['operations']
  ): Changeset {
    return {
      id: crypto.randomUUID(),
      projectId,
      baseRevision,
      operations,
      timestamp: new Date().toISOString(),
      clientId: localStorage.getItem('sync-client-id') || crypto.randomUUID(),
    };
  }

  static createOperation(
    op: 'create' | 'update' | 'delete' | 'move',
    path: string,
    value?: any,
    oldValue?: any,
    revisionId: string = '0'
  ): Changeset['operations'][0] {
    return { op, path, value, oldValue, revisionId };
  }
}

export const syncClient = new SyncClient();