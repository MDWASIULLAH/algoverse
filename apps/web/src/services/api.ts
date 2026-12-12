import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "@stores/authStore";
import type { ApiClientConfig, TokenStorage, AuthTokens, User } from "@algoverse/api-client-typescript";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";
const WS_BASE_URL = import.meta.env.VITE_WS_URL ?? "ws://localhost:8001";

class ApiClient {
  private client: AxiosInstance;
  private tokenStorage: TokenStorage;

  constructor(config: ApiClientConfig = {}) {
    this.tokenStorage = config.storage ?? {
      getAccessToken: () => localStorage.getItem("access_token"),
      getRefreshToken: () => localStorage.getItem("refresh_token"),
      setTokens: (tokens: AuthTokens) => {
        localStorage.setItem("access_token", tokens.accessToken);
        localStorage.setItem("refresh_token", tokens.refreshToken);
      },
      clearTokens: () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
      },
    };

    this.client = axios.create({
      baseURL: config.baseURL ?? API_BASE_URL,
      timeout: config.timeout ?? 30000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const accessToken = this.tokenStorage.getAccessToken();
        if (accessToken) {
          config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            await this.refreshToken();
            const accessToken = this.tokenStorage.getAccessToken();
            if (accessToken && originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            }
            return this.client(originalRequest);
          } catch {
            this.tokenStorage.clearTokens();
            useAuthStore.getState().logout();
            window.location.href = "/login";
            return Promise.reject(error);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  setAccessToken(token: string) {
    this.tokenStorage.setTokens({ accessToken: token, refreshToken: this.tokenStorage.getRefreshToken() ?? "" });
  }

  async refreshToken(): Promise<AuthTokens> {
    const refreshToken = this.tokenStorage.getRefreshToken();
    if (!refreshToken) throw new Error("No refresh token");

    const response = await axios.post(`${this.client.defaults.baseURL}/auth/refresh`, { refreshToken });
    const tokens: AuthTokens = {
      accessToken: response.data.accessToken,
      refreshToken: response.data.refreshToken,
    };
    this.tokenStorage.setTokens(tokens);
    return tokens;
  }

  async login(credentials: { email: string; password: string; rememberMe?: boolean }): Promise<{ user: User; accessToken: string; refreshToken: string }> {
    const response = await this.client.post("/auth/login", credentials);
    const tokens: AuthTokens = {
      accessToken: response.data.accessToken,
      refreshToken: response.data.refreshToken,
    };
    this.tokenStorage.setTokens(tokens);
    return { user: response.data.user, ...tokens };
  }

  async register(data: { email: string; password: string; name: string }): Promise<{ user: User; accessToken: string; refreshToken: string }> {
    const response = await this.client.post("/auth/register", data);
    const tokens: AuthTokens = {
      accessToken: response.data.accessToken,
      refreshToken: response.data.refreshToken,
    };
    this.tokenStorage.setTokens(tokens);
    return { user: response.data.user, ...tokens };
  }

  async logout(): Promise<void> {
    try {
      await this.client.post("/auth/logout");
    } finally {
      this.tokenStorage.clearTokens();
    }
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.client.get("/auth/me");
    return response.data;
  }

  async getProjects(): Promise<any[]> {
    const response = await this.client.get("/projects");
    return response.data;
  }

  async getProject(id: string): Promise<any> {
    const response = await this.client.get(`/projects/${id}`);
    return response.data;
  }

  async createProject(data: { name: string; description: string; language: string }): Promise<any> {
    const response = await this.client.post("/projects", data);
    return response.data;
  }

  async updateProject(id: string, data: any): Promise<any> {
    const response = await this.client.patch(`/projects/${id}`, data);
    return response.data;
  }

  async deleteProject(id: string): Promise<void> {
    await this.client.delete(`/projects/${id}`);
  }

  async getFile(projectId: string, fileId: string): Promise<any> {
    const response = await this.client.get(`/projects/${projectId}/files/${fileId}`);
    return response.data;
  }

  async createFile(projectId: string, data: { name: string; path: string; content: string; language: string }): Promise<any> {
    const response = await this.client.post(`/projects/${projectId}/files`, data);
    return response.data;
  }

  async updateFile(projectId: string, fileId: string, data: { content: string }): Promise<any> {
    const response = await this.client.patch(`/projects/${projectId}/files/${fileId}`, data);
    return response.data;
  }

  async deleteFile(projectId: string, fileId: string): Promise<void> {
    await this.client.delete(`/projects/${projectId}/files/${fileId}`);
  }

  async renameFile(projectId: string, fileId: string, data: { name: string; path: string }): Promise<any> {
    const response = await this.client.patch(`/projects/${projectId}/files/${fileId}/rename`, data);
    return response.data;
  }

  async execute(data: { code: string; language: string; input?: any; config?: any }): Promise<any> {
    const response = await this.client.post("/execute", data);
    return response.data;
  }

  async debug(data: { code: string; language: string; input?: any; config?: any }): Promise<any> {
    const response = await this.client.post("/debug", data);
    return response.data;
  }

  async visualize(data: { code: string; language: string; input?: any; config?: any }): Promise<any> {
    const response = await this.client.post("/visualize", data);
    return response.data;
  }

  async stopExecution(): Promise<void> {
    await this.client.post("/execute/stop");
  }

  async getTrace(traceId: string): Promise<any> {
    const response = await this.client.get(`/traces/${traceId}`);
    return response.data;
  }

  async listTraces(params?: { projectId?: string; limit?: number; offset?: number }): Promise<any> {
    const response = await this.client.get("/traces", { params });
    return response.data;
  }

  getWebSocketUrl(path: string): string {
    return `${WS_BASE_URL}${path}`;
  }
}

const apiClient = new ApiClient();

export { apiClient, ApiClient };
export type { ApiClientConfig, TokenStorage, AuthTokens, User };