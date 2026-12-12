/**
 * AlgoVerse API Client - React Query Hooks
 * TanStack Query integration for server state management
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
  UseMutationOptions,
  QueryKey,
} from '@tanstack/react-query';
import { getDefaultClient, ApiClient } from './client';
import type {
  User,
  LoginRequest,
  RegisterRequest,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  VerifyEmailRequest,
  ResendVerificationRequest,
  Project,
  CreateProjectRequest,
  UpdateProjectRequest,
  ProjectListParams,
  ExecutionRun,
  CreateRunRequest,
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
  PaginatedResponse,
  ApiResponse,
} from './types';

// ============================================================================
// Query Keys
// ============================================================================

export const queryKeys = {
  // Auth
  currentUser: ['auth', 'me'] as QueryKey,
  userStats: ['auth', 'stats'] as QueryKey,

  // Projects
  projects: (params?: ProjectListParams) => ['projects', 'list', params] as QueryKey,
  project: (id: string) => ['projects', 'detail', id] as QueryKey,

  // Runs
  runs: (params?: RunListParams) => ['runs', 'list', params] as QueryKey,
  run: (id: string) => ['runs', 'detail', id] as QueryKey,
  runLogs: (id: string) => ['runs', 'logs', id] as QueryKey,

  // Traces
  traces: (params?: TraceListParams) => ['traces', 'list', params] as QueryKey,
  trace: (id: string) => ['traces', 'detail', id] as QueryKey,
  traceFrames: (traceId: string, params?: { from?: number; to?: number; step?: number }) =>
    ['traces', 'frames', traceId, params] as QueryKey,
  traceFrame: (traceId: string, frameId: number) => ['traces', 'frame', traceId, frameId] as QueryKey,

  // Algorithms
  algorithms: (params?: AlgorithmListParams) => ['algorithms', 'list', params] as QueryKey,
  algorithm: (id: string) => ['algorithms', 'detail', id] as QueryKey,
  algorithmCategories: () => ['algorithms', 'categories'] as QueryKey,

  // Challenges
  challenges: (params?: AlgorithmListParams) => ['challenges', 'list', params] as QueryKey,
  challenge: (id: string) => ['challenges', 'detail', id] as QueryKey,
  challengeAttempts: (challengeId: string) => ['challenges', 'attempts', challengeId] as QueryKey,

  // Learning
  learningPaths: () => ['learning-paths', 'list'] as QueryKey,
  learningPath: (id: string) => ['learning-paths', 'detail', id] as QueryKey,
  userProgress: (learningPathId: string) => ['learning-paths', 'progress', learningPathId] as QueryKey,

  // Analytics
  dashboardAnalytics: () => ['analytics', 'dashboard'] as QueryKey,
} as const;

// ============================================================================
// Hook Factory
// ============================================================================

function getClient(): ApiClient {
  return getDefaultClient();
}

// ============================================================================
// Auth Hooks
// ============================================================================

export function useCurrentUser(
  options?: UseQueryOptions<ApiResponse<User>, Error>
) {
  return useQuery({
    queryKey: queryKeys.currentUser,
    queryFn: () => getClient().getCurrentUser(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      // Don't retry on 401
      if ('statusCode' in error && error.statusCode === 401) return false;
      return failureCount < 3;
    },
    ...options,
  });
}

export function useUserStats(
  options?: UseQueryOptions<ApiResponse<UserStats>, Error>
) {
  return useQuery({
    queryKey: queryKeys.userStats,
    queryFn: () => getClient().getUserStats(),
    staleTime: 2 * 60 * 1000, // 2 minutes
    ...options,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: LoginRequest) => getClient().login(data),
    onSuccess: (response) => {
      queryClient.setQueryData(queryKeys.currentUser, { data: response.data.user });
      queryClient.invalidateQueries({ queryKey: ['auth'] });
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: RegisterRequest) => getClient().register(data),
    onSuccess: (response) => {
      queryClient.setQueryData(queryKeys.currentUser, { data: response.data.user });
      queryClient.invalidateQueries({ queryKey: ['auth'] });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => getClient().logout(),
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export function useChangePassword(
  options?: UseMutationOptions<ApiResponse<void>, Error, ChangePasswordRequest>
) {
  return useMutation({
    mutationFn: (data) => getClient().changePassword(data),
    ...options,
  });
}

export function useForgotPassword(
  options?: UseMutationOptions<ApiResponse<void>, Error, ForgotPasswordRequest>
) {
  return useMutation({
    mutationFn: (data) => getClient().forgotPassword(data),
    ...options,
  });
}

export function useResetPassword(
  options?: UseMutationOptions<ApiResponse<void>, Error, ResetPasswordRequest>
) {
  return useMutation({
    mutationFn: (data) => getClient().resetPassword(data),
    ...options,
  });
}

export function useVerifyEmail(
  options?: UseMutationOptions<ApiResponse<void>, Error, VerifyEmailRequest>
) {
  return useMutation({
    mutationFn: (data) => getClient().verifyEmail(data),
    ...options,
  });
}

export function useResendVerification(
  options?: UseMutationOptions<ApiResponse<void>, Error, ResendVerificationRequest>
) {
  return useMutation({
    mutationFn: (data) => getClient().resendVerification(data),
    ...options,
  });
}

// ============================================================================
// Project Hooks
// ============================================================================

export function useProjects(
  params?: ProjectListParams,
  options?: UseQueryOptions<ApiResponse<PaginatedResponse<Project>>, Error>
) {
  return useQuery({
    queryKey: queryKeys.projects(params),
    queryFn: () => getClient().listProjects(params),
    staleTime: 30 * 1000, // 30 seconds
    ...options,
  });
}

export function useProject(
  id: string,
  options?: UseQueryOptions<ApiResponse<Project>, Error>
) {
  return useQuery({
    queryKey: queryKeys.project(id),
    queryFn: () => getClient().getProject(id),
    enabled: !!id,
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useCreateProject(
  options?: UseMutationOptions<ApiResponse<Project>, Error, CreateProjectRequest>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => getClient().createProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', 'list'] });
    },
    ...options,
  });
}

export function useUpdateProject(
  options?: UseMutationOptions<ApiResponse<Project>, Error, { id: string; data: UpdateProjectRequest }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => getClient().updateProject(id, data),
    onSuccess: (response) => {
      queryClient.setQueryData(queryKeys.project(response.data.id), { data: response.data });
      queryClient.invalidateQueries({ queryKey: ['projects', 'list'] });
    },
    ...options,
  });
}

export function useDeleteProject(
  options?: UseMutationOptions<ApiResponse<void>, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => getClient().deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', 'list'] });
    },
    ...options,
  });
}

export function useForkProject(
  options?: UseMutationOptions<ApiResponse<Project>, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => getClient().forkProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', 'list'] });
    },
    ...options,
  });
}

// ============================================================================
// Run Hooks
// ============================================================================

export function useRuns(
  params?: RunListParams,
  options?: UseQueryOptions<ApiResponse<PaginatedResponse<ExecutionRun>>, Error>
) {
  return useQuery({
    queryKey: queryKeys.runs(params),
    queryFn: () => getClient().listRuns(params),
    staleTime: 15 * 1000,
    ...options,
  });
}

export function useRun(
  id: string,
  options?: UseQueryOptions<ApiResponse<ExecutionRun>, Error>
) {
  return useQuery({
    queryKey: queryKeys.run(id),
    queryFn: () => getClient().getRun(id),
    enabled: !!id,
    staleTime: 5 * 1000,
    refetchInterval: (data) => {
      // Poll while running
      if (data.data?.data.status === 'running' || data.data?.data.status === 'queued') {
        return 2000;
      }
      return false;
    },
    ...options,
  });
}

export function useRunLogs(
  id: string,
  options?: UseQueryOptions<ApiResponse<string[]>, Error>
) {
  return useQuery({
    queryKey: queryKeys.runLogs(id),
    queryFn: () => getClient().getRunLogs(id),
    enabled: !!id,
    staleTime: 10 * 1000,
    ...options,
  });
}

export function useCreateRun(
  options?: UseMutationOptions<ApiResponse<ExecutionRun>, Error, CreateRunRequest>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => getClient().createRun(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['runs', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['projects', 'detail', response.data.projectId] });
    },
    ...options,
  });
}

export function useCancelRun(
  options?: UseMutationOptions<ApiResponse<void>, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => getClient().cancelRun(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['runs', 'detail', id] });
      queryClient.invalidateQueries({ queryKey: ['runs', 'list'] });
    },
    ...options,
  });
}

// ============================================================================
// Trace Hooks
// ============================================================================

export function useTraces(
  params?: TraceListParams,
  options?: UseQueryOptions<ApiResponse<PaginatedResponse<Trace>>, Error>
) {
  return useQuery({
    queryKey: queryKeys.traces(params),
    queryFn: () => getClient().listTraces(params),
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useTrace(
  id: string,
  options?: UseQueryOptions<ApiResponse<Trace>, Error>
) {
  return useQuery({
    queryKey: queryKeys.trace(id),
    queryFn: () => getClient().getTrace(id),
    enabled: !!id,
    staleTime: 60 * 1000,
    ...options,
  });
}

export function useTraceFrames(
  traceId: string,
  params?: { from?: number; to?: number; step?: number },
  options?: UseQueryOptions<ApiResponse<TraceFrame[]>, Error>
) {
  return useQuery({
    queryKey: queryKeys.traceFrames(traceId, params),
    queryFn: () => getClient().getTraceFrames(traceId, params),
    enabled: !!traceId,
    staleTime: 60 * 1000,
    ...options,
  });
}

export function useTraceFrame(
  traceId: string,
  frameId: number,
  options?: UseQueryOptions<ApiResponse<TraceFrame>, Error>
) {
  return useQuery({
    queryKey: queryKeys.traceFrame(traceId, frameId),
    queryFn: () => getClient().getTraceFrame(traceId, frameId),
    enabled: !!traceId && frameId >= 0,
    staleTime: 60 * 1000,
    ...options,
  });
}

// ============================================================================
// Algorithm Hooks
// ============================================================================

export function useAlgorithms(
  params?: AlgorithmListParams,
  options?: UseQueryOptions<ApiResponse<PaginatedResponse<Algorithm>>, Error>
) {
  return useQuery({
    queryKey: queryKeys.algorithms(params),
    queryFn: () => getClient().listAlgorithms(params),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useAlgorithm(
  id: string,
  options?: UseQueryOptions<ApiResponse<Algorithm>, Error>
) {
  return useQuery({
    queryKey: queryKeys.algorithm(id),
    queryFn: () => getClient().getAlgorithm(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useAlgorithmCategories(
  options?: UseQueryOptions<ApiResponse<string[]>, Error>
) {
  return useQuery({
    queryKey: queryKeys.algorithmCategories(),
    queryFn: () => getClient().getAlgorithmCategories(),
    staleTime: 10 * 60 * 1000,
    ...options,
  });
}

// ============================================================================
// Challenge Hooks
// ============================================================================

export function useChallenges(
  params?: AlgorithmListParams,
  options?: UseQueryOptions<ApiResponse<PaginatedResponse<Challenge>>, Error>
) {
  return useQuery({
    queryKey: queryKeys.challenges(params),
    queryFn: () => getClient().listChallenges(params),
    staleTime: 2 * 60 * 1000,
    ...options,
  });
}

export function useChallenge(
  id: string,
  options?: UseQueryOptions<ApiResponse<Challenge>, Error>
) {
  return useQuery({
    queryKey: queryKeys.challenge(id),
    queryFn: () => getClient().getChallenge(id),
    enabled: !!id,
    staleTime: 2 * 60 * 1000,
    ...options,
  });
}

export function useChallengeAttempts(
  challengeId: string,
  options?: UseQueryOptions<ApiResponse<ChallengeAttempt[]>, Error>
) {
  return useQuery({
    queryKey: queryKeys.challengeAttempts(challengeId),
    queryFn: () => getClient().getChallengeAttempts(challengeId),
    enabled: !!challengeId,
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useSubmitChallenge(
  options?: UseMutationOptions<ApiResponse<ChallengeAttempt>, Error, SubmitChallengeRequest>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => getClient().submitChallenge(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['challenges', 'attempts', variables.challengeId] });
      queryClient.invalidateQueries({ queryKey: ['challenges', 'detail', variables.challengeId] });
      queryClient.invalidateQueries({ queryKey: ['auth', 'stats'] });
    },
    ...options,
  });
}

// ============================================================================
// Learning Hooks
// ============================================================================

export function useLearningPaths(
  options?: UseQueryOptions<ApiResponse<LearningPath[]>, Error>
) {
  return useQuery({
    queryKey: queryKeys.learningPaths(),
    queryFn: () => getClient().listLearningPaths(),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useLearningPath(
  id: string,
  options?: UseQueryOptions<ApiResponse<LearningPath>, Error>
) {
  return useQuery({
    queryKey: queryKeys.learningPath(id),
    queryFn: () => getClient().getLearningPath(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useUserProgress(
  learningPathId: string,
  options?: UseQueryOptions<ApiResponse<UserProgress>, Error>
) {
  return useQuery({
    queryKey: queryKeys.userProgress(learningPathId),
    queryFn: () => getClient().getUserProgress(learningPathId),
    enabled: !!learningPathId,
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useUpdateLessonProgress(
  options?: UseMutationOptions<ApiResponse<UserProgress>, Error, { learningPathId: string; lessonId: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ learningPathId, lessonId }) => getClient().updateLessonProgress(learningPathId, lessonId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['learning-paths', 'progress', variables.learningPathId] });
      queryClient.invalidateQueries({ queryKey: ['learning-paths', 'detail', variables.learningPathId] });
    },
    ...options,
  });
}

// ============================================================================
// Analytics Hooks
// ============================================================================

export function useDashboardAnalytics(
  options?: UseQueryOptions<ApiResponse<DashboardAnalytics>, Error>
) {
  return useQuery({
    queryKey: queryKeys.dashboardAnalytics(),
    queryFn: () => getClient().getDashboardAnalytics(),
    staleTime: 60 * 1000,
    ...options,
  });
}

// ============================================================================
// Utility Hooks
// ============================================================================

export function useApiClient(): ApiClient {
  return getClient();
}

export function useInvalidateQuery(queryKey: QueryKey) {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey });
}

export function usePrefetchQuery<TQueryFnData = unknown, TError = Error>(
  queryKey: QueryKey,
  queryFn: () => Promise<TQueryFnData>,
  options?: { staleTime?: number }
) {
  const queryClient = useQueryClient();
  return () =>
    queryClient.prefetchQuery({
      queryKey,
      queryFn,
      staleTime: options?.staleTime ?? 5 * 60 * 1000,
    });
}
