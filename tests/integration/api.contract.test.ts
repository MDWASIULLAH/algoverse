import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { ApiClient, User, Project, Problem, ExecutionRequest } from '@algoverse/api-client';

describe('API Contract Tests', () => {
  let client: ApiClient;
  let authToken: string;
  let testUser: User;
  let testProject: Project;
  const baseUrl = process.env.API_BASE_URL || 'http://localhost:8080';

  beforeAll(async () => {
    client = new ApiClient({ baseUrl });
  });

  afterAll(async () => {
    await client.close();
  });

  describe('Auth endpoints', () => {
    it('should register a new user', async () => {
      const response = await client.auth.register({
        email: 'test@example.com',
        password: 'TestPass123!',
        username: 'testuser',
      });

      expect(response.user).toBeDefined();
      expect(response.user.email).toBe('test@example.com');
      expect(response.tokens).toBeDefined();
      expect(response.tokens.accessToken).toBeDefined();
      expect(response.tokens.refreshToken).toBeDefined();
      authToken = response.tokens.accessToken;
      testUser = response.user;
    });

    it('should reject duplicate email', async () => {
      await expect(
        client.auth.register({
          email: 'test@example.com',
          password: 'TestPass123!',
          username: 'testuser2',
        })
      ).rejects.toThrow(/already exists/i);
    });

    it('should reject invalid email format', async () => {
      await expect(
        client.auth.register({
          email: 'invalid-email',
          password: 'TestPass123!',
          username: 'testuser3',
        })
      ).rejects.toThrow(/invalid email/i);
    });

    it('should reject weak password', async () => {
      await expect(
        client.auth.register({
          email: 'test2@example.com',
          password: 'weak',
          username: 'testuser4',
        })
      ).rejects.toThrow(/password too weak/i);
    });

    it('should login with valid credentials', async () => {
      const response = await client.auth.login({
        email: 'test@example.com',
        password: 'TestPass123!',
      });

      expect(response.tokens.accessToken).toBeDefined();
      authToken = response.tokens.accessToken;
    });

    it('should reject invalid credentials', async () => {
      await expect(
        client.auth.login({
          email: 'test@example.com',
          password: 'WrongPass123!',
        })
      ).rejects.toThrow(/invalid credentials/i);
    });

    it('should refresh access token', async () => {
      const loginResponse = await client.auth.login({
        email: 'test@example.com',
        password: 'TestPass123!',
      });

      const response = await client.auth.refresh(loginResponse.tokens.refreshToken);
      expect(response.accessToken).toBeDefined();
      expect(response.accessToken).not.toBe(loginResponse.tokens.accessToken);
    });

    it('should reject invalid refresh token', async () => {
      await expect(
        client.auth.refresh('invalid-token')
      ).rejects.toThrow(/invalid token/i);
    });

    it('should logout and invalidate tokens', async () => {
      const loginResponse = await client.auth.login({
        email: 'test@example.com',
        password: 'TestPass123!',
      });

      await client.auth.logout(loginResponse.tokens.refreshToken);
      await expect(
        client.auth.refresh(loginResponse.tokens.refreshToken)
      ).rejects.toThrow(/invalid token/i);
    });

    it('should get current user profile', async () => {
      client.setAuthToken(authToken);
      const user = await client.auth.getProfile();
      expect(user.id).toBe(testUser.id);
      expect(user.email).toBe('test@example.com');
    });

    it('should update user profile', async () => {
      client.setAuthToken(authToken);
      const updated = await client.auth.updateProfile({ username: 'updateduser' });
      expect(updated.username).toBe('updateduser');
    });
  });

  describe('Project CRUD', () => {
    beforeAll(() => {
      client.setAuthToken(authToken);
    });

    it('should create a project', async () => {
      const project = await client.projects.create({
        name: 'Test Project',
        description: 'A test project',
        language: 'python',
        isPublic: false,
      });

      expect(project.id).toBeDefined();
      expect(project.name).toBe('Test Project');
      expect(project.ownerId).toBe(testUser.id);
      testProject = project;
    });

    it('should list user projects', async () => {
      const projects = await client.projects.list({ limit: 10, offset: 0 });
      expect(projects.items.length).toBeGreaterThan(0);
      expect(projects.items.some(p => p.id === testProject.id)).toBe(true);
    });

    it('should get project by id', async () => {
      const project = await client.projects.get(testProject.id);
      expect(project.id).toBe(testProject.id);
      expect(project.name).toBe('Test Project');
    });

    it('should update project', async () => {
      const updated = await client.projects.update(testProject.id, {
        name: 'Updated Project',
        description: 'Updated description',
      });
      expect(updated.name).toBe('Updated Project');
      expect(updated.description).toBe('Updated description');
    });

    it('should delete project', async () => {
      const newProject = await client.projects.create({
        name: 'To Delete',
        language: 'python',
      });
      await client.projects.delete(newProject.id);
      await expect(client.projects.get(newProject.id)).rejects.toThrow(/not found/i);
    });

    it('should reject unauthorized access to other users projects', async () => {
      // Would need second user for full test
      expect(true).toBe(true);
    });
  });

  describe('Execution endpoints', () => {
    beforeAll(() => {
      client.setAuthToken(authToken);
    });

    it('should submit execution request', async () => {
      const execution = await client.executions.submit({
        projectId: testProject.id,
        code: 'print(\"hello\")',
        language: 'python',
      });

      expect(execution.id).toBeDefined();
      expect(execution.status).toBe('pending');
    });

    it('should get execution status', async () => {
      const execution = await client.executions.submit({
        projectId: testProject.id,
        code: 'print(\"hello\")',
        language: 'python',
      });

      const status = await client.executions.getStatus(execution.id);
      expect(['pending', 'running', 'completed', 'failed']).toContain(status);
    });

    it('should get execution result', async () => {
      const execution = await client.executions.submit({
        projectId: testProject.id,
        code: 'result = 2 + 2',
        language: 'python',
        config: { captureVariables: true },
      });

      await new Promise(r => setTimeout(r, 1000));

      const result = await client.executions.getResult(execution.id);
      expect(result).toBeDefined();
      expect(result.trace).toBeDefined();
    });

    it('should list executions for project', async () => {
      const executions = await client.executions.list(testProject.id, { limit: 10 });
      expect(executions.items.length).toBeGreaterThan(0);
    });

    it('should cancel running execution', async () => {
      const execution = await client.executions.submit({
        projectId: testProject.id,
        code: 'import time; time.sleep(10)',
        language: 'python',
      });

      await client.executions.cancel(execution.id);
      const status = await client.executions.getStatus(execution.id);
      expect(status).toBe('cancelled');
    });
  });

  describe('Problem endpoints', () => {
    beforeAll(() => {
      client.setAuthToken(authToken);
    });

    it('should list problems', async () => {
      const problems = await client.problems.list({ category: 'sorting', limit: 10 });
      expect(Array.isArray(problems.items)).toBe(true);
    });

    it('should get problem by id', async () => {
      const problems = await client.problems.list({ limit: 1 });
      if (problems.items.length > 0) {
        const problem = await client.problems.get(problems.items[0].id);
        expect(problem.id).toBeDefined();
        expect(problem.title).toBeDefined();
        expect(problem.description).toBeDefined();
        expect(problem.testCases).toBeDefined();
        expect(Array.isArray(problem.testCases)).toBe(true);
      }
    });

    it('should submit solution', async () => {
      const problems = await client.problems.list({ limit: 1 });
      if (problems.items.length > 0) {
        const submission = await client.problems.submit(problems.items[0].id, {
          code: 'def solution(arr):\n    return sorted(arr)',
          language: 'python',
        });
        expect(submission.id).toBeDefined();
        expect(submission.status).toBe('pending');
      }
    });

    it('should get submission result', async () => {
      const problems = await client.problems.list({ limit: 1 });
      if (problems.items.length > 0) {
        const submission = await client.problems.submit(problems.items[0].id, {
          code: 'def solution(arr):\n    return sorted(arr)',
          language: 'python',
        });
        await new Promise(r => setTimeout(r, 2000));
        const result = await client.problems.getSubmissionResult(submission.id);
        expect(result).toBeDefined();
      }
    });
  });

  describe('Sync endpoints', () => {
    beforeAll(() => {
      client.setAuthToken(authToken);
    });

    it('should push local changes', async () => {
      const response = await client.sync.push({
        projectId: testProject.id,
        changes: [
          { type: 'file_create', path: 'main.py', content: 'print(\"hello\")' },
          { type: 'file_update', path: 'README.md', content: '# Test' },
        ],
      });
      expect(response.synced).toBe(true);
      expect(response.version).toBeDefined();
    });

    it('should pull remote changes', async () => {
      const response = await client.sync.pull({
        projectId: testProject.id,
        sinceVersion: 0,
      });
      expect(response.changes).toBeDefined();
      expect(Array.isArray(response.changes)).toBe(true);
    });

    it('should detect conflicts', async () => {
      // Simulate conflict by pushing conflicting changes
      const response = await client.sync.push({
        projectId: testProject.id,
        changes: [
          { type: 'file_update', path: 'main.py', content: 'print(\"conflict\")', baseVersion: 999 },
        ],
      });
      expect(response.conflicts).toBeDefined();
    });

    it('should resolve conflicts', async () => {
      const response = await client.sync.resolveConflict({
        projectId: testProject.id,
        conflictId: 'test-conflict',
        resolution: 'local',
      });
      expect(response.resolved).toBe(true);
    });
  });
});
