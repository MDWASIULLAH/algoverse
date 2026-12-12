# AlgoVerse Architecture

## Overview

AlgoVerse is a distributed, multi-language algorithm visualization platform built as a Turborepo monorepo. It consists of frontend applications (web, mobile), shared libraries, backend services, and infrastructure components.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              AlgoVerse Platform                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐                     │
│  │   Web App   │    │ Mobile App  │    │  CLI Tool   │  (Future)           │
│  │  (React)    │    │  (Flutter)  │    │             │                     │
│  └──────┬──────┘    └──────┬──────┘    └──────┬──────┘                     │
│         │                  │                  │                            │
│         └──────────────────┼──────────────────┘                            │
│                            ▼                                               │
│                    ┌───────────────┐                                      │
│                    │  API Gateway  │  (NGINX / Load Balancer)            │
│                    └───────┬───────┘                                      │
│                            │                                               │
│         ┌──────────────────┼──────────────────┐                           │
│         ▼                  ▼                  ▼                           │
│  ┌─────────────┐   ┌─────────────┐   ┌─────────────┐                     │
│  │  API Serv.  │   │  WebSocket  │   │   Auth      │                     │
│  │  (FastAPI)  │   │  Server     │   │  Service    │                     │
│  └──────┬──────┘   └──────┬──────┘   └──────┬──────┘                     │
│         │                 │                 │                            │
│         └─────────────────┼─────────────────┘                            │
│                           ▼                                              │
│              ┌─────────────────────────┐                                │
│              │   Message Queue         │  (Redis Streams / RabbitMQ)   │
│              │   (Execution Jobs)      │                                │
│              └───────────┬─────────────┘                                │
│                          │                                               │
│         ┌────────────────┼────────────────┐                             │
│         ▼                ▼                ▼                             │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐                       │
│  │  Worker     │ │  Worker     │ │  Worker     │  (Multi-language)     │
│  │  (Python)   │ │  (JS/TS)    │ │  (C++/Java) │                       │
│  └─────────────┘ └─────────────┘ └─────────────┘                       │
│         │                │                │                             │
│         └────────────────┼────────────────┘                             │
│                          ▼                                               │
│              ┌─────────────────────────┐                                │
│              │   Trace Collector       │                                │
│              │   (Structured Logs)     │                                │
│              └───────────┬─────────────┘                                │
│                          │                                               │
│         ┌────────────────┼────────────────┐                             │
│         ▼                ▼                ▼                             │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐                       │
│  │ PostgreSQL  │ │   Redis     │ │  Object     │                       │
│  │  (Primary)  │ │  (Cache)    │ │  Storage    │                       │
│  └─────────────┘ └─────────────┘ └─────────────┘                       │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Component Details

### Frontend Applications

#### Web App (`apps/web`)
- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + shadcn/ui (Radix UI primitives)
- **State Management**: Zustand (client) + TanStack Query (server)
- **Visualization**: Three.js + React Three Fiber + @react-three/drei
- **Editor**: Monaco Editor
- **Real-time**: Socket.IO client

#### Mobile App (`apps/mobile`)
- **Framework**: Flutter 3.19+ + Dart 3.3+
- **State Management**: Riverpod + flutter_hooks
- **Navigation**: GoRouter
- **Visualization**: fl_chart (2D) + Flame (3D)
- **Offline**: Drift (SQLite) + background sync

### Shared Packages (`packages/`)

| Package | Purpose | Consumers |
|---------|---------|-----------|
| `@algoverse/trace-schema` | TypeScript types for Trace Protocol v1.0 | All |
| `@algoverse/simulation-engine` | Core algorithm simulation logic | Web, Mobile, Workers |
| `@algoverse/algorithm-library` | 150+ curated algorithms | Web, Mobile, Workers |
| `@algoverse/visualization-engine` | Three.js/Canvas visualization components | Web |
| `@algoverse/educational-content` | Tutorials, challenges, curriculum | Web, Mobile |
| `@algoverse/shared-design-tokens` | Design system (colors, typography, spacing) | Web, Mobile |
| `@algoverse/api-client-typescript` | Type-safe API client + React Query hooks | Web |
| `@algoverse/api-client-dart` | Dart API client + Riverpod providers | Mobile |

### Backend Services (`services/`)

#### API Service (`services/api`)
- **Framework**: FastAPI (Python 3.11+)
- **Database**: PostgreSQL 15 + SQLAlchemy 2.0 + Alembic
- **Cache/Queue**: Redis 7 + Celery
- **Auth**: JWT (access + refresh tokens), OAuth2
- **API**: RESTful v1 + WebSocket for real-time traces
- **Monitoring**: Prometheus metrics, OpenTelemetry tracing

#### Execution Orchestrator (`services/execution-orchestrator`)
- **Job Queue**: Redis Streams / BullMQ
- **Worker Pool**: Kubernetes HPA based on queue depth
- **Sandbox**: gVisor / Firecracker microVMs
- **Resource Limits**: CPU, memory, time, network per execution
- **Trace Collection**: Structured JSON Lines streaming

#### Execution Workers (`services/execution-worker`)
- **Languages**: Python, JavaScript, C++, Java, Dart
- **Isolation**: Process-level + gVisor/Firecracker
- **Tracing**: Language-specific adapters injecting trace events
- **Communication**: gRPC + JSON Lines over stdout

#### Diagnostics Service (`services/diagnostics`)
- **Static Analysis**: Multi-language linters (ruff, eslint, clang-tidy, etc.)
- **Complexity Metrics**: Cyclomatic, cognitive, Halstead
- **Security Scanning**: SAST integration
- **Style Checking**: Prettier, Black, dart format

#### AI Mentor Service (`services/ai-mentor`)
- **LLM Providers**: OpenAI GPT-4, Anthropic Claude
- **RAG Pipeline**: pgvector + embeddings for documentation
- **Capabilities**: Code explanation, hint generation, bug detection, learning paths
- **Safety**: Prompt injection protection, output validation

#### Adapters (`services/adapters`)
- **Python**: `sys.settrace` + AST instrumentation
- **JavaScript**: Babel AST transformation
- **C++**: Clang LibTooling
- **Java**: Java Agent + ASM bytecode manipulation
- **Dart**: Dart VM Service

### Infrastructure (`infrastructure/`)

#### Docker (`infrastructure/docker`)
- Multi-stage Dockerfiles for each service
- docker-compose.yml for local development
- Health checks for all services

#### Deployment (`infrastructure/deployment`)
- Kubernetes manifests (Helm charts)
- GitHub Actions CI/CD
- ArgoCD GitOps
- Blue-green deployments

#### Sandbox (`infrastructure/sandbox`)
- gVisor runtime configuration
- Firecracker microVM setup
- WASM runtime (Wasmer/Wasmtime)
- Network policies (egress control)

#### Monitoring (`infrastructure/monitoring`)
- Prometheus + Alertmanager
- Grafana dashboards
- Loki log aggregation
- Tempo distributed tracing
- Custom metrics exporters

#### Database (`infrastructure/database`)
- PostgreSQL with pgvector extension
- Alembic migrations
- Read replicas for scaling
- Point-in-time recovery
- Automated backups

## Data Flow

### Code Execution Flow

```
User submits code
       │
       ▼
┌──────────────────┐
│  API Service     │  1. Validate request
│  (FastAPI)       │  2. Create ExecutionRun record
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Message Queue   │  3. Publish execution job
│  (Redis Streams) │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Orchestrator    │  4. Provision sandbox
│                  │  5. Route to language worker
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Language Worker │  6. Execute with tracing
│  (Python/JS/...) │  7. Stream trace events
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Trace Collector │  8. Aggregate trace frames
│                  │  9. Store in PostgreSQL
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  WebSocket Push  │  10. Real-time updates to clients
│  (Socket.IO)     │
└──────────────────┘
```

### Trace Data Flow

```
Execution Worker          Trace Collector           API Service            Frontend
     │                        │                        │                      │
     ├──── JSON Lines ──────►│                        │                      │
     │   (stdout)           │                        │                      │
     │                        ├──── Parse/Validate ──►│                      │
     │                        │   (Trace Schema)      │                      │
     │                        │                        ├──── WebSocket ─────►│
     │                        │                        │  (Real-time)       │
     │                        │                        │                      │
     │                        │◄─── Store Trace ──────┤                      │
     │                        │   (PostgreSQL)        │                      │
     │                        │                        │                      │
     │                        │                        │◄─── REST Query ────┤
     │                        │                        │  (Historical)      │
```

## Security Model

### Authentication & Authorization
- JWT access tokens (15 min) + refresh tokens (7 days)
- Role-based access control (User, Premium, Admin, Instructor)
- Project-level permissions (Owner, Editor, Viewer)
- Rate limiting per user/IP

### Execution Sandboxing
- gVisor/Firecracker isolation
- No network egress by default
- CPU/memory/time limits enforced
- Filesystem isolation
- Syscall filtering

### Data Protection
- TLS 1.3 for all communication
- Encryption at rest (PostgreSQL TDE, S3 SSE)
- PII minimization
- GDPR compliance (right to deletion, data portability)
- Audit logging for security events

## Scalability Considerations

### Horizontal Scaling
- Stateless API services (Kubernetes HPA)
- Celery workers auto-scale on queue depth
- Read replicas for PostgreSQL
- Redis Cluster for cache/queue
- CDN for static assets

### Performance Optimization
- Connection pooling (PgBouncer)
- Query optimization with indexes
- Redis caching for frequent queries
- Trace compression (zstd)
- Lazy loading for large traces

### Monitoring & Observability
- RED metrics (Rate, Errors, Duration)
- USE metrics (Utilization, Saturation, Errors)
- Distributed tracing (OpenTelemetry)
- Structured logging (JSON)
- Alerting on SLOs

## Technology Decisions

| Area | Decision | Rationale |
|------|----------|-----------|
| Monorepo | Turborepo | Fast builds, shared code, independent deployments |
| Web Framework | React + Vite | Ecosystem, performance, developer experience |
| Mobile Framework | Flutter | Single codebase, performance, native feel |
| Backend Framework | FastAPI | Async, type safety, OpenAPI generation |
| Database | PostgreSQL | ACID, JSONB, pgvector, maturity |
| Cache/Queue | Redis | Performance, streams, pub/sub |
| Visualization | Three.js | WebGL, 3D, ecosystem |
| Design System | Tailwind + Radix | Utility-first, accessible primitives |
| State (Web) | Zustand + TanStack Query | Simple, performant, server state |
| State (Mobile) | Riverpod | Compile-time safety, Flutter idiomatic |
| Tracing | Custom JSON Lines | Language-agnostic, streaming, structured |

## Future Extensibility

1. **Plugin System**: WASM-based algorithm plugins
2. **Collaborative Editing**: CRDT/Yjs for real-time co-editing
3. **AI Code Generation**: Integrated LLM for algorithm scaffolding
4. **Competitive Programming**: Contest mode with leaderboards
5. **Classroom Management**: Teacher dashboards, assignment system
6. **Mobile Offline-First**: Full offline execution with sync
7. **Enterprise SSO**: SAML/OIDC integration
8. **Custom Visualizations**: User-defined visualization templates
