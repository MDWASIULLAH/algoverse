/**
 * AlgoVerse API Client - Core Client
 * Axios-based HTTP client with authentication and error handling
 */

import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig,
} from 'axios';
import type {
  ApiResponse,
  ApiError,
  AuthTokens,
  User,
  LoginRequest,
  RegisterRequest,
  RefreshTokenRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
  VerifyEmailRequest,
  ResendVerificationRequest,
  Project,
  CreateProjectRequest,
  UpdateProjectRequest,
  ProjectListParams,
  ExecutionRun,
  CreateRunRequest,
  ExecutionConfig,
  RunListParams,
  Trace,
  TraceListParams,
  TraceFrame,
  Algorithm,
  AlgorithmListParams,
  Challenge,
  ChallengeAttempt,
  SubmitChallengeRequest,
  LearningPath,
  UserProgress,
  UserStats,
  DashboardAnalytics,
  Language,
  PaginatedResponse,
} from './types';

// ============================================================================
// Configuration
// ============================================================================

export interface ApiClientConfig {
  baseURL: string;
  timeout?: number;
  headers?: Record<string, string>;
  storage?: TokenStorage;
  onTokenRefresh?: (tokens: AuthTokens) => void;
  onAuthError?: (error: ApiError) => void;
}

export interface TokenStorage {
  getAccessToken(): string | null;
  setAccessToken(token: string): void;
  getRefreshToken(): string | null;
  setRefreshToken(token: string): void;
  clearTokens(): void;
}

export class LocalStorageTokenStorage implements TokenStorage {
  private readonly accessTokenKey = 'algoverse_access_token';
  private readonly refreshTokenKey = 'algoverse_refresh_token';

  getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(this.accessTokenKey);
  }

  setAccessToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(this.accessTokenKey, token);
  }

  getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(this.refreshTokenKey);
  }

  setRefreshToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(this.refreshTokenKey, token);
  }

  clearTokens(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(this.accessTokenKey);
    localStorage.removeItem(this.refreshTokenKey);
  }
}

export class MemoryTokenStorage implements TokenStorage {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  getAccessToken(): string | null {
    return this.accessToken;
  }

  setAccessToken(token: string): void {
    this.accessToken = token;
  }

  getRefreshToken(): string | null {
    return this.refreshToken;
  }

  setRefreshToken(token: string): void {
    this.refreshToken = token;
  }

  clearTokens(): void {
    this.accessToken = null;
    this.refreshToken = null;
  }
}

// ============================================================================
// API Client Class
// ============================================================================

export class ApiClient {
  private readonly client: AxiosInstance;
  private readonly storage: TokenStorage;
  private readonly onTokenRefresh?: (tokens: AuthTokens) => void;
  private readonly onAuthError?: (error: ApiError) => void;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (token: string) => void;
    reject: (error: Error) => void;
  }> = [];

  constructor(config: ApiClientConfig) {
    this.storage = config.storage || new LocalStorageTokenStorage();
    this.onTokenRefresh = config.onTokenRefresh;
    this.onAuthError = config.onAuthError;

    this.client = axios.create({
      baseURL: config.baseURL,
      timeout: config.timeout || 30000,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      withCredentials: true,
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor - add auth header
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = this.storage.getAccessToken();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor - handle token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError<ApiError>) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            // Queue the request
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            })
              .then((token) => {
                if (originalRequest.headers) {
                  originalRequest.headers.Authorization = `Bearer ${token}`;
                }
                return this.client(originalRequest);
              })
              .catch((err) => Promise.reject(err));
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const tokens = await this.refreshToken();
            this.processQueue(null, tokens.accessToken);
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${tokens.accessToken}`;
            }
            return this.client(originalRequest);
          } catch (refreshError) {
            this.processQueue(refreshError as Error, '');
            this.storage.clearTokens();
            this.onAuthError?.(refreshError as ApiError);
            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(this.normalizeError(error));
      }
    );
  }

  private processQueue(error: Error | null, token: string): void {
    this.failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error);
      } else {
        resolve(token);
      }
    });
    this.failedQueue = [];
  }

  private normalizeError(error: AxiosError<ApiError>): ApiError {
    if (error.response?.data) {
      return error.response.data;
    }

    return {
      code: 'NETWORK_ERROR',
      message: error.message || 'Network error occurred',
      statusCode: error.response?.status || 0,
      timestamp: new Date().toISOString(),
      path: error.config?.url || '',
    };
  }

  // ============================================================================
  // Authentication Methods
  // ============================================================================

  async login(credentials: LoginRequest): Promise<ApiResponse<{ user: User; tokens: AuthTokens }>> {
    const response = await this.client.post<ApiResponse<{ user: User; tokens: AuthTokens }>>(
      '/api/v1/auth/login',
      credentials
    );
    this.setTokens(response.data.data.tokens);
    return response.data;
  }

  async register(data: RegisterRequest): Promise<ApiResponse<{ user: User; tokens: AuthTokens }>> {
    const response = await this.client.post<ApiResponse<{ user: User; tokens: AuthTokens }>>(
      '/api/v1/auth/register',
      data
    );
    this.setTokens(response.data.data.tokens);
    return response.data;
  }

  async logout(): Promise<void> {
    try {
      await this.client.post('/api/v1/auth/logout');
    } finally {
      this.storage.clearTokens();
    }
  }

  async refreshToken(): Promise<AuthTokens> {
    const refreshToken = this.storage.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await this.client.post<ApiResponse<AuthTokens>>(
      '/api/v1/auth/refresh',
      { refreshToken } as RefreshTokenRequest
    );

    this.setTokens(response.data.data);
    this.onTokenRefresh?.(response.data.data);
    return response.data.data;
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    const response = await this.client.get<ApiResponse<User>>('/api/v1/auth/me');
    return response.data;
  }

  async updateProfile(data: Partial<User>): Promise<ApiResponse<User>> {
    const response = await this.client.patch<ApiResponse<User>>('/api/v1/auth/me', data);
    return response.data;
  }

  async changePassword(data: ChangePasswordRequest): Promise<ApiResponse<void>> {
    const response = await this.client.post<ApiResponse<void>>('/api/v1/auth/password', data);
    return response.data;
  }

  async forgotPassword(data: ForgotPasswordRequest): Promise<ApiResponse<void>> {
    const response = await this.client.post<ApiResponse<void>>('/api/v1/auth/forgot-password', data);
    return response.data;
  }

  async resetPassword(data: ResetPasswordRequest): Promise<ApiResponse<void>> {
    const response = await this.client.post<ApiResponse<void>>('/api/v1/auth/reset-password', data);
    return response.data;
  }

  async verifyEmail(data: VerifyEmailRequest): Promise<ApiResponse<void>> {
    const response = await this.client.post<ApiResponse<void>>('/api/v1/auth/verify-email', data);
    return response.data;
  }

  async resendVerification(data: ResendVerificationRequest): Promise<ApiResponse<void>> {
    const response = await this.client.post<ApiResponse<void>>('/api/v1/auth/resend-verification', data);
    return response.data;
  }

  private setTokens(tokens: AuthTokens): void {
    this.storage.setAccessToken(tokens.accessToken);
    this.storage.setRefreshToken(tokens.refreshToken);
  }

  // ============================================================================
  // Project Methods
  // ============================================================================

  async createProject(data: CreateProjectRequest): Promise<ApiResponse<Project>> {
    const response = await this.client.post<ApiResponse<Project>>('/api/v1/projects', data);
    return response.data;
  }

  async getProject(id: string): Promise<ApiResponse<Project>> {
    const response = await this.client.get<ApiResponse<Project>>(`/api/v1/projects/${id}`);
    return response.data;
  }

  async updateProject(id: string, data: UpdateProjectRequest): Promise<ApiResponse<Project>> {
    const response = await this.client.patch<ApiResponse<Project>>(`/api/v1/projects/${id}`, data);
    return response.data;
  }

  async deleteProject(id: string): Promise<ApiResponse<void>> {
    const response = await this.client.delete<ApiResponse<void>>(`/api/v1/projects/${id}`);
    return response.data;
  }

  async listProjects(params?: ProjectListParams): Promise<ApiResponse<PaginatedResponse<Project>>> {
    const response = await this.client.get<ApiResponse<PaginatedResponse<Project>>>(
      '/api/v1/projects',
      { params }
    );
    return response.data;
  }

  async forkProject(id: string): Promise<ApiResponse<Project>> {
    const response = await this.client.post<ApiResponse<Project>>(`/api/v1/projects/${id}/fork`);
    return response.data;
  }

  async addCollaborator(projectId: string, userId: string, role: 'viewer' | 'editor'): Promise<ApiResponse<void>> {
    const response = await this.client.post<ApiResponse<void>>(
      `/api/v1/projects/${projectId}/collaborators`,
      { userId, role }
    );
    return response.data;
  }

  async removeCollaborator(projectId: string, userId: string): Promise<ApiResponse<void>> {
    const response = await this.client.delete<ApiResponse<void>>(
      `/api/v1/projects/${projectId}/collaborators/${userId}`
    );
    return response.data;
  }

  // ============================================================================
  // Execution Methods
  // ============================================================================

  async createRun(data: CreateRunRequest): Promise<ApiResponse<ExecutionRun>> {
    const response = await this.client.post<ApiResponse<ExecutionRun>>('/api/v1/runs', data);
    return response.data;
  }

  async getRun(id: string): Promise<ApiResponse<ExecutionRun>> {
    const response = await this.client.get<ApiResponse<ExecutionRun>>(`/api/v1/runs/${id}`);
    return response.data;
  }

  async cancelRun(id: string): Promise<ApiResponse<void>> {
    const response = await this.client.post<ApiResponse<void>>(`/api/v1/runs/${id}/cancel`);
    return response.data;
  }

  async listRuns(params?: RunListParams): Promise<ApiResponse<PaginatedResponse<ExecutionRun>>> {
    const response = await this.client.get<ApiResponse<PaginatedResponse<ExecutionRun>>>(
      '/api/v1/runs',
      { params }
    );
    return response.data;
  }

  async getRunLogs(id: string): Promise<ApiResponse<string[]>> {
    const response = await this.client.get<ApiResponse<string[]>>(`/api/v1/runs/${id}/logs`);
    return response.data;
  }

  // ============================================================================
  // Trace Methods
  // ============================================================================

  async getTrace(id: string): Promise<ApiResponse<Trace>> {
    const response = await this.client.get<ApiResponse<Trace>>(`/api/v1/traces/${id}`);
    return response.data;
  }

  async getTraceFrames(traceId: string, params?: { from?: number; to?: number; step?: number }): Promise<ApiResponse<TraceFrame[]>> {
    const response = await this.client.get<ApiResponse<TraceFrame[]>>(
      `/api/v1/traces/${traceId}/frames`,
      { params }
    );
    return response.data;
  }

  async getTraceFrame(traceId: string, frameId: number): Promise<ApiResponse<TraceFrame>> {
    const response = await this.client.get<ApiResponse<TraceFrame>>(
      `/api/v1/traces/${traceId}/frames/${frameId}`
    );
    return response.data;
  }

  async downloadTrace(traceId: string): Promise<Blob> {
    const response = await this.client.get(`/api/v1/traces/${traceId}/download`, {
      responseType: 'blob',
    });
    return response.data;
  }

  async listTraces(params?: TraceListParams): Promise<ApiResponse<PaginatedResponse<Trace>>> {
    const response = await this.client.get<ApiResponse<PaginatedResponse<Trace>>>(
      '/api/v1/traces',
      { params }
    );
    return response.data;
  }

  // ============================================================================
  // Algorithm Methods
  // ============================================================================

  async getAlgorithm(id: string): Promise<ApiResponse<Algorithm>> {
    const response = await this.client.get<ApiResponse<Algorithm>>(`/api/v1/algorithms/${id}`);
    return response.data;
  }

  async listAlgorithms(params?: AlgorithmListParams): Promise<ApiResponse<PaginatedResponse<Algorithm>>> {
    const response = await this.client.get<ApiResponse<PaginatedResponse<Algorithm>>>(
      '/api/v1/algorithms',
      { params }
    );
    return response.data;
  }

  async getAlgorithmCategories(): Promise<ApiResponse<string[]>> {
    const response = await this.client.get<ApiResponse<string[]>>('/api/v1/algorithms/categories');
    return response.data;
  }

  // ============================================================================
  // Challenge Methods
  // ============================================================================

  async getChallenge(id: string): Promise<ApiResponse<Challenge>> {
    const response = await this.client.get<ApiResponse<Challenge>>(`/api/v1/challenges/${id}`);
    return response.data;
  }

  async listChallenges(params?: AlgorithmListParams): Promise<ApiResponse<PaginatedResponse<Challenge>>> {
    const response = await this.client.get<ApiResponse<PaginatedResponse<Challenge>>>(
      '/api/v1/challenges',
      { params }
    );
    return response.data;
  }

  async submitChallenge(data: SubmitChallengeRequest): Promise<ApiResponse<ChallengeAttempt>> {
    const response = await this.client.post<ApiResponse<ChallengeAttempt>>(
      '/api/v1/challenges/submit',
      data
    );
    return response.data;
  }

  async getChallengeAttempts(challengeId: string): Promise<ApiResponse<ChallengeAttempt[]>> {
    const response = await this.client.get<ApiResponse<ChallengeAttempt[]>>(
      `/api/v1/challenges/${challengeId}/attempts`
    );
    return response.data;
  }

  // ============================================================================
  // Learning Methods
  // ============================================================================

  async getLearningPath(id: string): Promise<ApiResponse<LearningPath>> {
    const response = await this.client.get<ApiResponse<LearningPath>>(`/api/v1/learning-paths/${id}`);
    return response.data;
  }

  async listLearningPaths(): Promise<ApiResponse<LearningPath[]>> {
    const response = await this.client.get<ApiResponse<LearningPath[]>>('/api/v1/learning-paths');
    return response.data;
  }

  async getUserProgress(learningPathId: string): Promise<ApiResponse<UserProgress>> {
    const response = await this.client.get<ApiResponse<UserProgress>>(
      `/api/v1/learning-paths/${learningPathId}/progress`
    );
    return response.data;
  }

  async updateLessonProgress(learningPathId: string, lessonId: string): Promise<ApiResponse<UserProgress>> {
    const response = await this.client.post<ApiResponse<UserProgress>>(
      `/api/v1/learning-paths/${learningPathId}/progress`,
      { lessonId }
    );
    return response.data;
  }

  async getUserStats(): Promise<ApiResponse<UserStats>> {
    const response = await this.client.get<ApiResponse<UserStats>>('/api/v1/users/stats');
    return response.data;
  }

  // ============================================================================
  // Analytics Methods
  // ============================================================================

  async getDashboardAnalytics(): Promise<ApiResponse<DashboardAnalytics>> {
    const response = await this.client.get<ApiResponse<DashboardAnalytics>>('/api/v1/analytics/dashboard');
    return response.data;
  }

  // ============================================================================
  // Utility Methods
  // ============================================================================

  getClient(): AxiosInstance {
    return this.client;
  }

  setBaseURL(baseURL: string): void {
    this.client.defaults.baseURL = baseURL;
  }

  setDefaultHeader(key: string, value: string): void {
    this.client.defaults.headers.common[key] = value;
  }

  removeDefaultHeader(key: string): void {
    delete this.client.defaults.headers.common[key];
  }

  isAuthenticated(): boolean {
    return !!this.storage.getAccessToken();
  }

  getAccessToken(): string | null {
    return this.storage.getAccessToken();
  }
}

// ============================================================================
// Factory Function
// ============================================================================

let defaultClient: ApiClient | null = null;

export function createApiClient(config: ApiClientConfig): ApiClient {
  return new ApiClient(config);
}

export function getDefaultClient(): ApiClient {
  if (!defaultClient) {
    defaultClient = new ApiClient({
      baseURL: typeof window !== 'undefined'
        ? window.location.origin
        : process.env.API_BASE_URL || 'http://localhost:8000',
      storage: typeof window !== 'undefined'
        ? new LocalStorageTokenStorage()
        : new MemoryTokenStorage(),
    });
  }
  return defaultClient;
}

export function setDefaultClient(client: ApiClient): void {
  defaultClient = client;
}
