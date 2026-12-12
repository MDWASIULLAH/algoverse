# AlgoVerse API Reference

## Base URL

```
Production:  https://api.algoverse.dev/api/v1
Staging:     https://staging-api.algoverse.dev/api/v1
Development: http://localhost:8000/api/v1
```

## Authentication

All authenticated endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <access_token>
```

Tokens are obtained via the `/auth/login` or `/auth/register` endpoints.

### Token Response

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 1800
}
```

### Refresh Token

```bash
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

## Error Responses

All errors follow a consistent format:

```json
{
  "code": "ERROR_CODE",
  "message": "Human readable error message",
  "details": {},
  "status_code": 400,
  "timestamp": "2024-01-15T10:30:00Z",
  "path": "/api/v1/projects"
}
```

Common error codes:
- `VALIDATION_ERROR` (400) - Request validation failed
- `UNAUTHORIZED` (401) - Invalid or missing authentication
- `FORBIDDEN` (403) - Insufficient permissions
- `NOT_FOUND` (404) - Resource not found
- `CONFLICT` (409) - Resource conflict
- `RATE_LIMITED` (429) - Too many requests
- `INTERNAL_ERROR` (500) - Server error

## Pagination

List endpoints support pagination:

```bash
GET /api/v1/projects?page=1&page_size=20&sort_by=created_at&sort_order=desc
```

Response format:

```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "page_size": 20,
    "total_pages": 5,
    "total_items": 100,
    "has_next": true,
    "has_prev": false
  }
}
```

## Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Login with email/password |
| POST | `/auth/register` | Register new user |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/logout` | Logout (client-side) |
| GET | `/auth/me` | Get current user |
| PATCH | `/auth/me` | Update profile |
| POST | `/auth/password` | Change password |
| POST | `/auth/forgot-password` | Request password reset |
| POST | `/auth/reset-password` | Reset password with token |
| POST | `/auth/verify-email` | Verify email |
| POST | `/auth/resend-verification` | Resend verification email |

### Users

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users/stats` | Get user statistics |

### Projects

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/projects` | Create project |
| GET | `/projects` | List projects (paginated) |
| GET | `/projects/{id}` | Get project |
| PATCH | `/projects/{id}` | Update project |
| DELETE | `/projects/{id}` | Delete project |
| POST | `/projects/{id}/fork` | Fork project |
| POST | `/projects/{id}/collaborators` | Add collaborator |
| DELETE | `/projects/{id}/collaborators/{user_id}` | Remove collaborator |

### Executions

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/runs` | Create execution run |
| GET | `/runs` | List runs (paginated) |
| GET | `/runs/{id}` | Get run |
| POST | `/runs/{id}/cancel` | Cancel running execution |
| GET | `/runs/{id}/logs` | Get execution logs |

### Traces

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/traces` | List traces (paginated) |
| GET | `/traces/{id}` | Get trace metadata |
| GET | `/traces/{id}/frames` | Get trace frames (paginated) |
| GET | `/traces/{id}/frames/{frame_id}` | Get specific frame |
| GET | `/traces/{id}/download` | Download trace file |

### Algorithms

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/algorithms` | List algorithms (paginated) |
| GET | `/algorithms/{id}` | Get algorithm details |
| GET | `/algorithms/categories` | Get algorithm categories |

### Challenges

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/challenges` | List challenges (paginated) |
| GET | `/challenges/{id}` | Get challenge details |
| POST | `/challenges/submit` | Submit challenge solution |
| GET | `/challenges/{id}/attempts` | Get user attempts |

### Learning Paths

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/learning-paths` | List learning paths |
| GET | `/learning-paths/{id}` | Get learning path |
| GET | `/learning-paths/{id}/progress` | Get user progress |
| POST | `/learning-paths/{id}/progress` | Update lesson progress |

### Analytics

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/analytics/dashboard` | Get dashboard analytics |

## WebSocket API

### Connection

```
ws://localhost:8000/api/v1/ws/traces/{trace_id}?token=<access_token>
```

### Messages

#### Server → Client: Frame Update

```json
{
  "type": "frame",
  "data": {
    "frame_id": 42,
    "timestamp": "2024-01-15T10:30:00.123Z",
    "location": {"file": "sort.py", "line": 10, "column": 5},
    "call_stack": [...],
    "variables": {"arr": [1, 2, 3]},
    "highlights": {...},
    "metrics": {...}
  }
}
```

#### Server → Client: Execution Status

```json
{
  "type": "status",
  "data": {
    "status": "running",
    "progress": 0.45,
    "current_frame": 42,
    "total_frames": 100
  }
}
```

#### Server → Client: Error

```json
{
  "type": "error",
  "data": {
    "code": "EXECUTION_ERROR",
    "message": "Division by zero",
    "frame_id": 42
  }
}
```

## Rate Limiting

- Default: 100 requests/minute per IP
- Authenticated: 1000 requests/minute per user
- Headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

## SDKs

- **TypeScript**: `@algoverse/api-client-typescript`
- **Dart**: `algoverse_api_client_dart`
- **Python**: `algoverse-api-client` (planned)

## OpenAPI Specification

Available at:
- `/openapi.json` (JSON)
- `/docs` (Swagger UI)
- `/redoc` (ReDoc)
