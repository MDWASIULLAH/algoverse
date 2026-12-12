// AlgoVerse API Client - Endpoint Definitions
// Centralized endpoint paths for easy maintenance

export const ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    CHANGE_PASSWORD: '/auth/change-password',
    VERIFY_EMAIL: '/auth/verify-email',
    RESEND_VERIFICATION: '/auth/resend-verification',
  },

  // Users
  USERS: {
    ME: '/users/me',
    AVATAR: '/users/me/avatar',
    PREFERENCES: '/users/me/preferences',
  },

  // Algorithms
  ALGORITHMS: {
    LIST: '/algorithms',
    GET: (id: string) => `/algorithms/${id}`,
    GET_BY_SLUG: (slug: string) => `/algorithms/slug/${slug}`,
  },

  // Projects
  PROJECTS: {
    LIST: '/projects',
    GET: (id: string) => `/projects/${id}`,
    CREATE: '/projects',
    UPDATE: (id: string) => `/projects/${id}`,
    DELETE: (id: string) => `/projects/${id}`,
    CLONE: (id: string) => `/projects/${id}/clone`,
    SHARE: (id: string) => `/projects/${id}/share`,
    STAR: (id: string) => `/projects/${id}/star`,
    UNSTAR: (id: string) => `/projects/${id}/star`,
  },

  // Traces / Executions
  TRACES: {
    LIST: '/traces',
    GET: (id: string) => `/traces/${id}`,
    SUMMARY: (id: string) => `/traces/${id}/summary`,
    CREATE: '/traces',
    EXECUTE: (id: string) => `/traces/${id}/execute`,
    BREAKPOINTS: (id: string) => `/traces/${id}/breakpoints`,
    BREAKPOINT: (traceId: string, stepId: string) => `/traces/${traceId}/breakpoints/${stepId}`,
    BOOKMARKS: (id: string) => `/traces/${id}/bookmarks`,
    BOOKMARK: (traceId: string, bookmarkId: string) => `/traces/${traceId}/bookmarks/${bookmarkId}`,
    CANCEL: (id: string) => `/traces/${id}/cancel`,
  },

  // Problems / Practice
  PROBLEMS: {
    LIST: '/problems',
    GET: (id: string) => `/problems/${id}`,
    GET_BY_SLUG: (slug: string) => `/problems/slug/${slug}`,
    SUBMISSIONS: (id: string) => `/problems/${id}/submissions`,
  },

  SUBMISSIONS: {
    CREATE: '/submissions',
    GET: (id: string) => `/submissions/${id}`,
    RESULT: (id: string) => `/submissions/${id}/result`,
  },

  // AI Mentor
  MENTOR: {
    SESSIONS: '/mentor/sessions',
    SESSION: (id: string) => `/mentor/sessions/${id}`,
    MESSAGES: (sessionId: string) => `/mentor/sessions/${sessionId}/messages`,
    EXPLAIN: '/mentor/explain',
    DEBUG: '/mentor/debug',
  },

  // Analytics
  ANALYTICS: {
    ME: '/analytics/me',
    LEADERBOARD: '/analytics/leaderboard',
  },

  // Settings
  SETTINGS: {
    NOTIFICATIONS: '/settings/notifications',
    PRIVACY: '/settings/privacy',
    SECURITY: '/settings/security',
    SECURITY_SESSIONS: '/settings/security/sessions',
    SECURITY_SESSION: (id: string) => `/settings/security/sessions/${id}`,
    SECURITY_REVOKE_ALL: '/settings/security/sessions/revoke-all',
    SECURITY_2FA_ENABLE: '/settings/security/2fa/enable',
    SECURITY_2FA_DISABLE: '/settings/security/2fa/disable',
    BILLING: '/settings/billing',
  },
} as const;

// Type helper to extract endpoint paths
export type EndpointPath = typeof ENDPOINTS[keyof typeof ENDPOINTS] extends string
  ? typeof ENDPOINTS[keyof typeof ENDPOINTS]
  : typeof ENDPOINTS[keyof typeof ENDPOINTS] extends (...args: unknown[]) => string
  ? ReturnType<typeof ENDPOINTS[keyof typeof ENDPOINTS]>
  : never;

// HTTP Methods
export const HTTP_METHODS = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  PATCH: 'PATCH',
  DELETE: 'DELETE',
} as const;

// Content Types
export const CONTENT_TYPES = {
  JSON: 'application/json',
  FORM_DATA: 'multipart/form-data',
  URL_ENCODED: 'application/x-www-form-urlencoded',
  TEXT: 'text/plain',
  EVENT_STREAM: 'text/event-stream',
} as const;

// Headers
export const HEADERS = {
  AUTHORIZATION: 'Authorization',
  CONTENT_TYPE: 'Content-Type',
  ACCEPT: 'Accept',
  REQUEST_ID: 'X-Request-ID',
  IDEMPOTENCY_KEY: 'Idempotency-Key',
} as const;

// Query Parameter Keys
export const QUERY_PARAMS = {
  LIMIT: 'limit',
  OFFSET: 'offset',
  SORT_BY: 'sortBy',
  SORT_ORDER: 'sortOrder',
  SEARCH: 'search',
  CATEGORY: 'category',
  DIFFICULTY: 'difficulty',
  TAGS: 'tags',
  STATUS: 'status',
  ALGORITHM_ID: 'algorithmId',
  PROJECT_ID: 'projectId',
  IS_PUBLIC: 'isPublic',
  IS_STARRED: 'isStarred',
  PERIOD: 'period',
} as const;
