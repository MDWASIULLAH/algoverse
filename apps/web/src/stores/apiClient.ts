import axios from 'axios';
import { createApiClient, type ApiClient } from '@algoverse/api-client-typescript';
import { useAuthStore } from './authStore';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

const baseClient = createApiClient({
  baseURL: API_BASE_URL,
  timeout: 30000,
  onTokenRefresh: (tokens) => {
    useAuthStore.getState().updateUser({} as any);
  },
  onAuthError: () => {
    useAuthStore.getState().logout();
    window.location.href = '/login';
  },
});

const transport = axios.create({ baseURL: API_BASE_URL, timeout: 30000, withCredentials: true });

// Extended client with additional methods
export const apiClient = {
  ...baseClient,
  login: baseClient.login.bind(baseClient),
  register: baseClient.register.bind(baseClient),
  getCurrentUser: baseClient.getCurrentUser.bind(baseClient),
  getProjects: baseClient.listProjects.bind(baseClient),
  getProject: baseClient.getProject.bind(baseClient),
  createProject: baseClient.createProject.bind(baseClient),
  updateProject: baseClient.updateProject.bind(baseClient),
  deleteProject: baseClient.deleteProject.bind(baseClient),

  // Auth extensions
  async logout(refreshToken?: string) {
    return transport.post('/auth/logout', { refresh_token: refreshToken || useAuthStore.getState().refreshToken });
  },

  async logoutAll() {
    return transport.post('/auth/logout-all');
  },

  async changePassword(data: { currentPassword: string; newPassword: string }) {
    return transport.post('/auth/password', data);
  },

  async forgotPassword(email: string) {
    return transport.post('/auth/forgot-password', { email });
  },

  async resetPassword(token: string, password: string) {
    return transport.post('/auth/reset-password', { token, password });
  },

  async verifyEmail(token: string) {
    return transport.post('/auth/verify-email', { token });
  },

  async resendVerification(email: string) {
    return transport.post('/auth/resend-verification', { email });
  },

  async deleteAccount() {
    return transport.delete('/auth/me');
  },

  async getSessions() {
    return transport.get('/auth/sessions');
  },

  async revokeSession(sessionId: string) {
    return transport.delete(`/auth/sessions/${sessionId}`);
  },

  async getGoogleOAuthUrl() {
    return transport.get('/auth/oauth/google');
  },

  // Sync
  async syncProject(projectId: string, data: {
    clientId: string;
    lastKnownRevision: string;
    changesets: any[];
  }) {
    return transport.post('/sync/sync', { projectId, ...data });
  },

  async getSyncStatus(projectId: string) {
    return transport.get('/sync/status', { params: { projectId } });
  },

  async resolveConflict(conflictId: string, data: {
    resolution: 'local' | 'remote' | 'merged';
    mergedChangeset?: any;
  }) {
    return transport.post('/sync/conflicts', { conflictId, ...data });
  },

  async getSnapshot(projectId: string) {
    return transport.get('/sync/snapshot', { params: { projectId } });
  },

  async getRevisions(projectId: string, sinceRevision?: string, limit?: number) {
    const params: Record<string, string> = { projectId };
    if (sinceRevision) params.sinceRevision = sinceRevision;
    if (limit) params.limit = String(limit);
    return transport.get('/sync/revisions', { params });
  },

  // Projects
  async getProjectFiles(projectId: string) {
    return transport.get(`/projects/${projectId}/files`);
  },

  async updateProjectFiles(projectId: string, files: any[]) {
    return transport.put(`/projects/${projectId}/files`, files);
  },

  async forkProject(projectId: string, name?: string) {
    return transport.post(`/projects/${projectId}/fork`, { name });
  },

  async listCollaborators(projectId: string) {
    return transport.get(`/projects/${projectId}/collaborators`);
  },

  async addCollaborator(projectId: string, userId: string, role: string) {
    return transport.post(`/projects/${projectId}/collaborators`, { userId, role });
  },

  async updateCollaborator(projectId: string, userId: string, role: string) {
    return transport.patch(`/projects/${projectId}/collaborators/${userId}`, { role });
  },

  async removeCollaborator(projectId: string, userId: string) {
    return transport.delete(`/projects/${projectId}/collaborators/${userId}`);
  },

  // Execution
  async runCode(data: {
    language: string;
    sourceCode: string;
    inputData?: any;
    timeLimitMs?: number;
    memoryLimitMb?: number;
  }) {
    return transport.post('/run-code', data);
  },

  async getRunLogs(runId: string, limit?: number) {
    return transport.get(`/runs/${runId}/logs`, { params: { limit } });
  },

  async getTraceFrames(traceId: string, startFrame?: number, endFrame?: number) {
    const params: Record<string, string> = {};
    if (startFrame !== undefined) params.startFrame = String(startFrame);
    if (endFrame !== undefined) params.endFrame = String(endFrame);
    return transport.get(`/traces/${traceId}/frames`, { params });
  },

  async getTraceEvents(traceId: string, eventTypes?: string[]) {
    const params: Record<string, string> = {};
    if (eventTypes) params.eventTypes = eventTypes.join(',');
    return transport.get(`/traces/${traceId}/events`, { params });
  },

  // Problems
  async runProblemCode(problemId: string, data: {
    language: string;
    sourceCode: string;
    inputData?: any;
    timeLimitMs?: number;
    memoryLimitMb?: number;
  }) {
    return transport.post(`/problems/${problemId}/run`, data);
  },

  // Learning
  async getLearningProgress(topicId?: string) {
    const params: Record<string, string> = {};
    if (topicId) params.topicId = topicId;
    return transport.get('/learning/progress', { params });
  },

  async updateLearningProgress(data: {
    topicId: string;
    topicName: string;
    category: string;
    masteryLevel: number;
    timeSpentSeconds: number;
    problemsSolved: number;
    problemsAttempted: number;
  }) {
    return transport.post('/learning/progress', data);
  },

  async getTopicMastery(category?: string) {
    const params: Record<string, string> = {};
    if (category) params.category = category;
    return transport.get('/learning/mastery', { params });
  },

  async recordPrediction(data: {
    problemId: string;
    predictedComplexity: string;
    actualComplexity?: string;
    predictedOutput?: any;
    actualOutput?: any;
    isCorrect?: boolean;
    confidence: number;
    explanation?: string;
  }) {
    return transport.post('/learning/predictions', data);
  },

  async getAnalytics() {
    return transport.get('/learning/analytics');
  },

  async getLearningPaths() {
    return transport.get('/learning/paths');
  },

  async enrollInPath(pathId: string) {
    return transport.post(`/learning/paths/${pathId}/enroll`);
  },

  // Mentor
  async askMentor(data: {
    query: string;
    context?: any;
    conversationId?: string;
  }) {
    return transport.post('/mentor/ask', data);
  },

  async getMentorConversations(page?: number, pageSize?: number, archived?: boolean) {
    const params: Record<string, string> = {};
    if (page) params.page = String(page);
    if (pageSize) params.pageSize = String(pageSize);
    if (archived !== undefined) params.archived = String(archived);
    return transport.get('/mentor/conversations', { params });
  },

  async getMentorConversation(conversationId: string) {
    return transport.get(`/mentor/conversations/${conversationId}`);
  },

  async createMentorConversation(title?: string) {
    return transport.post('/mentor/conversations', { title });
  },

  async updateMentorConversation(conversationId: string, data: { title?: string; isArchived?: boolean }) {
    return transport.patch(`/mentor/conversations/${conversationId}`, data);
  },

  async deleteMentorConversation(conversationId: string) {
    return transport.delete(`/mentor/conversations/${conversationId}`);
  },

  async getMentorSuggestions(context: any) {
    return transport.post('/mentor/suggestions', context);
  },

  // Proxy all other methods to base client
  get: transport.get.bind(transport),
  post: transport.post.bind(transport),
  put: transport.put.bind(transport),
  patch: transport.patch.bind(transport),
  delete: transport.delete.bind(transport),
  setAccessToken: (token: string) => {
    transport.defaults.headers.common.Authorization = `Bearer ${token}`;
  },


};

export default apiClient;