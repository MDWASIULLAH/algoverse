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
    return baseClient.post('/auth/logout', { refresh_token: refreshToken || useAuthStore.getState().refreshToken });
  },

  async logoutAll() {
    return baseClient.post('/auth/logout-all');
  },

  async changePassword(data: { currentPassword: string; newPassword: string }) {
    return baseClient.post('/auth/password', data);
  },

  async forgotPassword(email: string) {
    return baseClient.post('/auth/forgot-password', { email });
  },

  async resetPassword(token: string, password: string) {
    return baseClient.post('/auth/reset-password', { token, password });
  },

  async verifyEmail(token: string) {
    return baseClient.post('/auth/verify-email', { token });
  },

  async resendVerification(email: string) {
    return baseClient.post('/auth/resend-verification', { email });
  },

  async deleteAccount() {
    return baseClient.delete('/auth/me');
  },

  async getSessions() {
    return baseClient.get('/auth/sessions');
  },

  async revokeSession(sessionId: string) {
    return baseClient.delete(`/auth/sessions/${sessionId}`);
  },

  async getGoogleOAuthUrl() {
    return baseClient.get('/auth/oauth/google');
  },

  // Sync
  async syncProject(projectId: string, data: {
    clientId: string;
    lastKnownRevision: string;
    changesets: any[];
  }) {
    return baseClient.post('/sync/sync', { projectId, ...data });
  },

  async getSyncStatus(projectId: string) {
    return baseClient.get('/sync/status', { params: { projectId } });
  },

  async resolveConflict(conflictId: string, data: {
    resolution: 'local' | 'remote' | 'merged';
    mergedChangeset?: any;
  }) {
    return baseClient.post('/sync/conflicts', { conflictId, ...data });
  },

  async getSnapshot(projectId: string) {
    return baseClient.get('/sync/snapshot', { params: { projectId } });
  },

  async getRevisions(projectId: string, sinceRevision?: string, limit?: number) {
    const params: Record<string, string> = { projectId };
    if (sinceRevision) params.sinceRevision = sinceRevision;
    if (limit) params.limit = String(limit);
    return baseClient.get('/sync/revisions', { params });
  },

  // Projects
  async getProjectFiles(projectId: string) {
    return baseClient.get(`/projects/${projectId}/files`);
  },

  async updateProjectFiles(projectId: string, files: any[]) {
    return baseClient.put(`/projects/${projectId}/files`, files);
  },

  async forkProject(projectId: string, name?: string) {
    return baseClient.post(`/projects/${projectId}/fork`, { name });
  },

  async listCollaborators(projectId: string) {
    return baseClient.get(`/projects/${projectId}/collaborators`);
  },

  async addCollaborator(projectId: string, userId: string, role: string) {
    return baseClient.post(`/projects/${projectId}/collaborators`, { userId, role });
  },

  async updateCollaborator(projectId: string, userId: string, role: string) {
    return baseClient.patch(`/projects/${projectId}/collaborators/${userId}`, { role });
  },

  async removeCollaborator(projectId: string, userId: string) {
    return baseClient.delete(`/projects/${projectId}/collaborators/${userId}`);
  },

  // Execution
  async runCode(data: {
    language: string;
    sourceCode: string;
    inputData?: any;
    timeLimitMs?: number;
    memoryLimitMb?: number;
  }) {
    return baseClient.post('/run-code', data);
  },

  async getRunLogs(runId: string, limit?: number) {
    return baseClient.get(`/runs/${runId}/logs`, { params: { limit } });
  },

  async getTraceFrames(traceId: string, startFrame?: number, endFrame?: number) {
    const params: Record<string, string> = {};
    if (startFrame !== undefined) params.startFrame = String(startFrame);
    if (endFrame !== undefined) params.endFrame = String(endFrame);
    return baseClient.get(`/traces/${traceId}/frames`, { params });
  },

  async getTraceEvents(traceId: string, eventTypes?: string[]) {
    const params: Record<string, string> = {};
    if (eventTypes) params.eventTypes = eventTypes.join(',');
    return baseClient.get(`/traces/${traceId}/events`, { params });
  },

  // Problems
  async runProblemCode(problemId: string, data: {
    language: string;
    sourceCode: string;
    inputData?: any;
    timeLimitMs?: number;
    memoryLimitMb?: number;
  }) {
    return baseClient.post(`/problems/${problemId}/run`, data);
  },

  // Learning
  async getLearningProgress(topicId?: string) {
    const params: Record<string, string> = {};
    if (topicId) params.topicId = topicId;
    return baseClient.get('/learning/progress', { params });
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
    return baseClient.post('/learning/progress', data);
  },

  async getTopicMastery(category?: string) {
    const params: Record<string, string> = {};
    if (category) params.category = category;
    return baseClient.get('/learning/mastery', { params });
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
    return baseClient.post('/learning/predictions', data);
  },

  async getAnalytics() {
    return baseClient.get('/learning/analytics');
  },

  async getLearningPaths() {
    return baseClient.get('/learning/paths');
  },

  async enrollInPath(pathId: string) {
    return baseClient.post(`/learning/paths/${pathId}/enroll`);
  },

  // Mentor
  async askMentor(data: {
    query: string;
    context?: any;
    conversationId?: string;
  }) {
    return baseClient.post('/mentor/ask', data);
  },

  async getMentorConversations(page?: number, pageSize?: number, archived?: boolean) {
    const params: Record<string, string> = {};
    if (page) params.page = String(page);
    if (pageSize) params.pageSize = String(pageSize);
    if (archived !== undefined) params.archived = String(archived);
    return baseClient.get('/mentor/conversations', { params });
  },

  async getMentorConversation(conversationId: string) {
    return baseClient.get(`/mentor/conversations/${conversationId}`);
  },

  async createMentorConversation(title?: string) {
    return baseClient.post('/mentor/conversations', { title });
  },

  async updateMentorConversation(conversationId: string, data: { title?: string; isArchived?: boolean }) {
    return baseClient.patch(`/mentor/conversations/${conversationId}`, data);
  },

  async deleteMentorConversation(conversationId: string) {
    return baseClient.delete(`/mentor/conversations/${conversationId}`);
  },

  async getMentorSuggestions(context: any) {
    return baseClient.post('/mentor/suggestions', context);
  },

  // Proxy all other methods to base client
  get: baseClient.get.bind(baseClient),
  post: baseClient.post.bind(baseClient),
  put: baseClient.put.bind(baseClient),
  patch: baseClient.patch.bind(baseClient),
  delete: baseClient.delete.bind(baseClient),
  setAccessToken: baseClient.setAccessToken.bind(baseClient),


};

export default apiClient;