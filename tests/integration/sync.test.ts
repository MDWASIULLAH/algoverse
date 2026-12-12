import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { SyncClient, SyncConflict, SyncChange } from '@algoverse/api-client';

describe('Sync Integration', () => {
  let client: SyncClient;
  let projectId: string;
  const baseUrl = process.env.API_BASE_URL || 'http://localhost:8080';

  beforeAll(async () => {
    client = new SyncClient({ baseUrl });
    // Setup: create test project and authenticate
    projectId = await setupTestProject();
  });

  afterAll(async () => {
    await client.close();
  });

  async function setupTestProject(): Promise<string> {
    // Implementation would create a test project
    return 'test-project-id';
  }

  describe('Offline draft creation', () => {
    it('should create local draft when offline', async () => {
      const draft = client.createDraft(projectId, {
        files: {
          'main.py': 'def hello():\n    print(\"world\")',
          'test.py': 'assert hello() == None',
        },
        metadata: { name: 'Offline Draft', description: 'Created offline' },
      });

      expect(draft.id).toBeDefined();
      expect(draft.status).toBe('draft');
      expect(draft.files).toHaveProperty('main.py');
    });

    it('should track changes in draft', async () => {
      const draft = client.createDraft(projectId, { files: { 'main.py': 'v1' } });
      
      draft.updateFile('main.py', 'v2');
      draft.createFile('new.py', 'new content');
      draft.deleteFile('test.py');

      const changes = draft.getPendingChanges();
      expect(changes).toHaveLength(3);
      expect(changes.some(c => c.type === 'file_update' && c.path === 'main.py')).toBe(true);
      expect(changes.some(c => c.type === 'file_create' && c.path === 'new.py')).toBe(true);
      expect(changes.some(c => c.type === 'file_delete' && c.path === 'test.py')).toBe(true);
    });

    it('should persist draft to local storage', async () => {
      const draft = client.createDraft(projectId, { files: { 'main.py': 'content' } });
      await draft.save();
      
      const loaded = await client.loadDraft(draft.id);
      expect(loaded.files['main.py']).toBe('content');
    });

    it('should support multiple drafts per project', async () => {
      const draft1 = client.createDraft(projectId, { files: { 'a.py': '1' } });
      const draft2 = client.createDraft(projectId, { files: { 'b.py': '2' } });
      
      expect(draft1.id).not.toBe(draft2.id);
    });
  });

  describe('Push/pull changes', () => {
    it('should push draft changes to server', async () => {
      const draft = client.createDraft(projectId, { files: { 'main.py': 'pushed content' } });
      
      const result = await client.pushDraft(draft);
      expect(result.synced).toBe(true);
      expect(result.serverVersion).toBeGreaterThan(0);
    });

    it('should pull latest changes from server', async () => {
      const result = await client.pullChanges(projectId, { sinceVersion: 0 });
      expect(result.changes).toBeDefined();
      expect(result.currentVersion).toBeGreaterThanOrEqual(0);
    });

    it('should handle incremental sync', async () => {
      const v1 = await client.pullChanges(projectId, { sinceVersion: 0 });
      const v2 = await client.pullChanges(projectId, { sinceVersion: v1.currentVersion });
      
      expect(v2.currentVersion).toBeGreaterThanOrEqual(v1.currentVersion);
    });

    it('should merge non-conflicting changes', async () => {
      const draft = client.createDraft(projectId, { files: { 'local.py': 'local' } });
      await client.pushDraft(draft);
      
      // Simulate remote change to different file
      await client.simulateRemoteChange(projectId, { 'remote.py': 'remote' });
      
      const result = await client.pullChanges(projectId, { sinceVersion: 1 });
      const merged = draft.mergeChanges(result.changes);
      
      expect(merged.files).toHaveProperty('local.py');
      expect(merged.files).toHaveProperty('remote.py');
    });
  });

  describe('Conflict detection', () => {
    it('should detect concurrent modification conflict', async () => {
      const draft = client.createDraft(projectId, { files: { 'shared.py': 'v1' } });
      
      // Simulate remote change to same file
      await client.simulateRemoteChange(projectId, { 'shared.py': 'v2_remote' });
      
      // Local change to same file
      draft.updateFile('shared.py', 'v2_local');
      
      const conflicts = await client.detectConflicts(draft.getPendingChanges());
      expect(conflicts.length).toBeGreaterThan(0);
      expect(conflicts[0].type).toBe('concurrent_modification');
      expect(conflicts[0].path).toBe('shared.py');
    });

    it('should detect delete-modify conflict', async () => {
      const draft = client.createDraft(projectId, { files: { 'to_delete.py': 'content' } });
      
      // Simulate remote modification
      await client.simulateRemoteChange(projectId, { 'to_delete.py': 'modified' });
      
      // Local deletion
      draft.deleteFile('to_delete.py');
      
      const conflicts = await client.detectConflicts(draft.getPendingChanges());
      expect(conflicts.some(c => c.type === 'delete_modify')).toBe(true);
    });

    it('should detect create-create conflict', async () => {
      const draft = client.createDraft(projectId, { files: {} });
      
      // Simulate remote file creation
      await client.simulateRemoteChange(projectId, { 'new.py': 'remote' });
      
      // Local file creation with same name
      draft.createFile('new.py', 'local');
      
      const conflicts = await client.detectConflicts(draft.getPendingChanges());
      expect(conflicts.some(c => c.type === 'create_create')).toBe(true);
    });

    it('should report conflict details', async () => {
      const draft = client.createDraft(projectId, { files: { 'conflict.py': 'base' } });
      await client.simulateRemoteChange(projectId, { 'conflict.py': 'remote' });
      draft.updateFile('conflict.py', 'local');
      
      const conflicts = await client.detectConflicts(draft.getPendingChanges());
      const conflict = conflicts[0];
      
      expect(conflict.localVersion).toBeDefined();
      expect(conflict.remoteVersion).toBeDefined();
      expect(conflict.baseVersion).toBeDefined();
      expect(conflict.localContent).toBe('local');
      expect(conflict.remoteContent).toBe('remote');
    });
  });

  describe('Conflict resolution', () => {
    it('should resolve with local version', async () => {
      const draft = client.createDraft(projectId, { files: { 'resolve.py': 'base' } });
      await client.simulateRemoteChange(projectId, { 'resolve.py': 'remote' });
      draft.updateFile('resolve.py', 'local');
      
      const conflicts = await client.detectConflicts(draft.getPendingChanges());
      const result = await client.resolveConflict(conflicts[0].id, 'local');
      
      expect(result.resolved).toBe(true);
      expect(result.mergedContent).toBe('local');
    });

    it('should resolve with remote version', async () => {
      const draft = client.createDraft(projectId, { files: { 'resolve.py': 'base' } });
      await client.simulateRemoteChange(projectId, { 'resolve.py': 'remote' });
      draft.updateFile('resolve.py', 'local');
      
      const conflicts = await client.detectConflicts(draft.getPendingChanges());
      const result = await client.resolveConflict(conflicts[0].id, 'remote');
      
      expect(result.resolved).toBe(true);
      expect(result.mergedContent).toBe('remote');
    });

    it('should resolve with manual merge', async () => {
      const draft = client.createDraft(projectId, { files: { 'resolve.py': 'base' } });
      await client.simulateRemoteChange(projectId, { 'resolve.py': 'remote' });
      draft.updateFile('resolve.py', 'local');
      
      const conflicts = await client.detectConflicts(draft.getPendingChanges());
      const result = await client.resolveConflict(conflicts[0].id, 'manual', 'manual merged content');
      
      expect(result.resolved).toBe(true);
      expect(result.mergedContent).toBe('manual merged content');
    });

    it('should auto-resolve non-overlapping changes', async () => {
      const draft = client.createDraft(projectId, { files: { 'file.py': 'line1\nline2\nline3' } });
      
      // Remote changes line 1
      await client.simulateRemoteChange(projectId, { 'file.py': 'remote_line1\nline2\nline3' });
      
      // Local changes line 3
      draft.updateFile('file.py', 'line1\nline2\nlocal_line3');
      
      const conflicts = await client.detectConflicts(draft.getPendingChanges());
      expect(conflicts.length).toBe(0);
      
      const result = await client.autoMerge(draft.getPendingChanges());
      expect(result.autoResolved).toBe(true);
      expect(result.mergedContent).toContain('remote_line1');
      expect(result.mergedContent).toContain('local_line3');
    });

    it('should maintain conflict history', async () => {
      const draft = client.createDraft(projectId, { files: { 'history.py': 'base' } });
      await client.simulateRemoteChange(projectId, { 'history.py': 'remote' });
      draft.updateFile('history.py', 'local');
      
      const conflicts = await client.detectConflicts(draft.getPendingChanges());
      await client.resolveConflict(conflicts[0].id, 'local');
      
      const history = await client.getConflictHistory(projectId);
      expect(history.length).toBeGreaterThan(0);
      expect(history[0].resolution).toBe('local');
    });
  });
});
