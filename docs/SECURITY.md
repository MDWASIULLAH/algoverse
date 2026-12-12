# Security Model

## Threat Model

### Assets to Protect

1. **User Data**: PII, credentials, preferences, learning progress
2. **Code & IP**: User-submitted algorithms, proprietary implementations
3. **Execution Traces**: Algorithmic behavior data, performance metrics
4. **System Integrity**: Service availability, data consistency
5. **Infrastructure**: Compute resources, network, storage

### Threat Actors

| Actor | Motivation | Capability |
|-------|------------|------------|
| External Attacker | Data theft, service disruption | Network access, automated tools |
| Malicious User | Resource abuse, data exfiltration | Authenticated access, code execution |
| Compromised Worker | Lateral movement, data access | Container escape, privilege escalation |
| Insider Threat | Data access, sabotage | Elevated privileges, system knowledge |

### Attack Surface

```
┌─────────────────────────────────────────────────────────────┐
                    ATTACK SURFACE MAP                         
├─────────────────────────────────────────────────────────────┤
                                                              
  Internet                                                    
       │                                                      
       ▼                                                      
┌─────────────┐    ┌─────────────┐    ┌─────────────┐        
│   WAF/      │───►│  API Gateway │───►│  Load       │        
│   DDoS      │    │  (NGINX)     │    │  Balancer   │        
└─────────────┘    └──────┬──────┘    └─────────────┘        
                          │                                    
       ┌──────────────────┼──────────────────┐                 
       ▼                  ▼                  ▼                 
┌─────────────┐    ┌─────────────┐    ┌─────────────┐        
│  Auth       │    │  API        │    │  WebSocket  │        
│  Service    │    │  Service    │    │  Server     │        
└─────────────┘    └──────┬──────┘    └─────────────┘        
                          │                                    
       ┌──────────────────┼──────────────────┐                 
       ▼                  ▼                  ▼                 
┌─────────────┐    ┌─────────────┐    ┌─────────────┐        
│  Message    │    │  Database   │    │  Cache/     │        
│  Queue      │    │  (PostgreSQL)│   │  Queue      │        
│  (Redis)    │    │             │    │  (Redis)    │        
└─────────────┘    └─────────────┘    └─────────────┘        
       │                                    ▲                 
       ▼                                    │                 
┌─────────────────────────────────────────────┐             
│           Execution Workers                 │             
│  ┌─────────┐ ┌─────────┐ ┌─────────┐       │             
│  │ Python  │ │   JS    │ │  C++    │ ...   │             
│  │ Sandbox │ │ Sandbox │ │ Sandbox │       │             
│  └─────────┘ └─────────┘ └─────────┘       │             
└─────────────────────────────────────────────┘             
                                                              
```

## Security Controls

### Network Security

#### TLS Configuration
- **Minimum**: TLS 1.2 (TLS 1.3 preferred)
- **Cipher Suites**: ECDHE + AES-GCM or CHACHA20-POLY1305
- **Certificates**: 2048-bit RSA or P-256 ECDSA, valid ≤ 90 days
- **HSTS**: Enabled with 1-year max-age, includeSubDomains, preload
- **Certificate Pinning**: For mobile app (future)

#### Network Segmentation
```
┌─────────────────────────────────────────────────────────────┐
                    NETWORK ZONES                             
├─────────────────────────────────────────────────────────────┤
                                                              
  DMZ (Public)                                               
  ├── API Gateway (NGINX)                                    
  ├── Web App (Static)                                       
  └── Load Balancer                                          
                                                              
  Application Zone (Private)                                 
  ├── API Services                                           
  ├── WebSocket Servers                                      
  ├── Auth Service                                           
  └── Orchestrator                                           
                                                              
  Data Zone (Private, Restricted)                            
  ├── PostgreSQL (Primary + Replicas)                        
  ├── Redis Cluster                                          
  └── Object Storage (S3/GCS)                                
                                                              
  Execution Zone (Isolated, No Egress)                       
  ├── Python Workers                                         
  ├── JavaScript Workers                                     
  ├── C++ Workers                                            
  ├── Java Workers                                           
  └── Dart Workers                                           
                                                              
  Management Zone (Bastion)                                  
  ├── Monitoring (Prometheus, Grafana)                       
  ├── Logging (Loki)                                         
  ├── Tracing (Tempo)                                        
  └── CI/CD Runners                                          
                                                              
```

#### Firewall Rules

| Source Zone | Destination Zone | Protocol | Port | Purpose |
|-------------|------------------|----------|------|---------|
| Internet | DMZ | HTTPS | 443 | Public API |
| Internet | DMZ | WSS | 443 | WebSocket |
| DMZ | Application | HTTPS | 8000 | API Gateway → Services |
| Application | Data | PostgreSQL | 5432 | Database access |
| Application | Data | Redis | 6379 | Cache/Queue |
| Application | Execution | gRPC | 50051 | Worker communication |
| Management | All | SSH/HTTPS | 22/443 | Admin access |

#### Egress Control (Execution Zone)
- **Default Deny**: No outbound internet access
- **Allowlist**: Package registries (PyPI, npm, Maven, pub.dev) via proxy
- **Monitoring**: All egress attempts logged and alerted

### Authentication & Authorization

#### Authentication Methods

1. **Primary**: Email/Password + JWT
2. **OAuth2/OIDC**: Google, GitHub, Microsoft (future)
3. **SSO**: SAML 2.0 for enterprise (future)
4. **MFA**: TOTP, WebAuthn (future)

#### Token Management

| Token Type | Lifetime | Storage | Rotation |
|------------|----------|---------|----------|
| Access Token | 15 minutes | Memory (SPA) / Secure HTTPOnly Cookie | Automatic |
| Refresh Token | 7 days | Secure HTTPOnly Cookie / Keychain | On use |
| API Key | Configurable | Hashed in DB | Manual |
| Service Token | 1 hour | Vault/Secret Manager | Automatic |

#### Password Policy
- Minimum 12 characters
- Require: uppercase, lowercase, number, special char
- Breach check via HaveIBeenPwned API
- Argon2id hashing (memory-hard)
- Rate limiting: 5 attempts/15 min per IP

#### Authorization Model

**RBAC Roles**:
| Role | Permissions |
|------|-------------|
| `user` | Own projects, public algorithms, challenges |
| `premium` | User + private algorithms, advanced analytics |
| `instructor` | Premium + create challenges, manage learning paths |
| `admin` | Full system access, user management, configuration |

**Resource Permissions**:
```
Project:  owner > editor > viewer
Run:      owner > project collaborators
Trace:    owner > project collaborators
Algorithm: public (read), admin (write)
Challenge: published (read), instructor (write), admin (manage)
```

### Code Execution Security

#### Sandbox Architecture

```
┌─────────────────────────────────────────────────────────────┐
                    SANDBOX LAYERS                            
├─────────────────────────────────────────────────────────────┤
                                                              
  Layer 1: Container Runtime (gVisor / Firecracker)          
  ├── Syscall filtering (seccomp-bpf)                        
  ├── Filesystem virtualization                              
  ├── Network namespace isolation                            
  ├── User namespace (rootless)                              
  └── Resource limits (cgroups v2)                           
                                                              
  Layer 2: Language Runtime                                  
  ├── Restricted standard library                            
  ├── Disabled dangerous modules                             
  ├── Resource quotas (CPU, memory, time, files)            
  └── No subprocess/thread creation                          
                                                              
  Layer 3: Application                                       
  ├── Input validation & sanitization                        
  ├── Output size limits                                     
  ├── Execution timeout enforcement                          
  └── Trace-only mode (no side effects)                      
                                                              
```

#### Language-Specific Restrictions

| Language | Disabled/Restricted |
|----------|---------------------|
| Python | `os`, `subprocess`, `sys`, `importlib`, `ctypes`, `socket`, `multiprocessing`, `threading`, `eval`, `exec`, `open` (restricted), `__import__` |
| JavaScript | `child_process`, `fs` (restricted), `net`, `cluster`, `worker_threads`, `vm`, `eval`, `Function`, `process` (restricted) |
| C++ | No filesystem, no network, no threads, no dynamic loading, restricted syscalls |
| Java | SecurityManager, no `Runtime.exec`, no `ProcessBuilder`, no reflection on sensitive classes, no JNI |
| Dart | No `dart:io`, no `dart:ffi`, no isolates (except controlled), no `Process` |

#### Resource Limits (Per Execution)

| Resource | Default Limit | Max (Premium) |
|----------|---------------|---------------|
| CPU Time | 30 seconds | 300 seconds |
| Wall Time | 60 seconds | 600 seconds |
| Memory | 512 MB | 2 GB |
| Stack | 8 MB | 64 MB |
| Processes | 1 | 1 |
| Threads | 10 | 50 |
| File Descriptors | 64 | 256 |
| Output Size | 10 MB | 100 MB |
| Trace Events | 100,000 | 1,000,000 |

### Data Protection

#### Encryption

| State | Algorithm | Key Management |
|-------|-----------|----------------|
| In Transit | TLS 1.3 (AES-256-GCM) | Automated (Let's Encrypt / ACME) |
| At Rest (DB) | AES-256 (PostgreSQL TDE) | Cloud KMS / HashiCorp Vault |
| At Rest (Files) | AES-256 (S3 SSE-S3 / GCS CMEK) | Cloud KMS |
| Backups | AES-256-GCM | Separate key hierarchy |
| Secrets | Argon2id (passwords), AES-256-GCM (tokens) | Vault |

#### Key Rotation
- **Database Encryption**: Annual
- **TLS Certificates**: 90 days (automated)
- **JWT Signing**: 90 days (with overlap)
- **API Keys**: On demand / annual
- **Backup Encryption**: Annual

#### Data Minimization
- Collect only necessary PII
- Pseudonymize analytics data
- Auto-delete inactive accounts (2 years)
- Right to erasure (GDPR Art. 17) implementation

### Application Security

#### Secure Coding Practices
- **SAST**: Integrated in CI (ruff, eslint, clang-tidy, spotbugs)
- **DAST**: Automated scans against staging
- **Dependency Scanning**: Dependabot / Renovate + OSV
- **Secrets Detection**: GitLeaks in pre-commit + CI
- **Code Review**: Required for all changes

#### Input Validation
- **API**: Pydantic v2 models with strict validation
- **WebSocket**: Message schema validation
- **File Upload**: Type, size, content validation
- **Code Execution**: Syntax validation before sandbox

#### Output Encoding
- **HTML**: Automatic via React/Flutter
- **JSON**: Proper escaping via serializers
- **SQL**: Parameterized queries only (SQLAlchemy ORM)
- **Shell**: Never used (no shell=True)

#### Security Headers
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://api.algoverse.dev wss://api.algoverse.dev;
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
```

### Monitoring & Incident Response

#### Security Logging

| Event | Log Level | Retention |
|-------|-----------|-----------|
| Authentication success/failure | INFO/WARN | 1 year |
| Authorization denial | WARN | 1 year |
| Privilege escalation | ERROR | 2 years |
| Code execution (all) | INFO | 90 days |
| Sandbox violations | ERROR | 2 years |
| Rate limit exceeded | WARN | 90 days |
| Configuration changes | INFO | 2 years |
| Secret access | INFO | 2 years |

#### Alerting Rules

| Alert | Condition | Severity | Response |
|-------|-----------|----------|----------|
| Brute Force | >10 failed logins/5min/IP | HIGH | Auto-block IP, notify |
| Privilege Escalation | Role change to admin | CRITICAL | Page on-call, audit |
| Sandbox Escape | Container anomaly detected | CRITICAL | Isolate, investigate |
| Data Exfiltration | Unusual egress from execution zone | HIGH | Block, investigate |
| Token Theft | Refresh token used from new device | HIGH | Revoke tokens, notify user |
| Vulnerability | CVE in dependency (CVSS ≥ 7) | HIGH | Patch within 72h |

#### Incident Response Plan

1. **Detect**: Automated alerts + user reports
2. **Triage**: Severity assessment (P0-P3)
3. **Contain**: Isolate affected systems
4. **Eradicate**: Remove threat, patch vulnerability
5. **Recover**: Restore services, verify integrity
6. **Postmortem**: Blameless review within 5 days

### Compliance

| Standard | Scope | Status |
|----------|-------|--------|
| SOC 2 Type II | Security, Availability | Planned 2025 |
| GDPR | EU User Data | Compliant |
| CCPA | California Users | Compliant |
| FERPA | Educational Records | Compliant (design) |
| ISO 27001 | Information Security | Planned 2026 |

### Security Checklist for Developers

- [ ] All inputs validated with Pydantic/Zod
- [ ] No raw SQL queries (use ORM)
- [ ] No `eval`/`exec`/dynamic code execution
- [ ] Secrets in Vault, never in code
- [ ] Dependencies scanned weekly
- [ ] Security tests in CI pipeline
- [ ] Error messages don't leak internals
- [ ] Rate limiting on all endpoints
- [ ] Audit logs for sensitive operations
- [ ] CSP headers on all responses

## Reporting Security Issues

**Email**: security@algoverse.dev
**PGP Key**: Available on website
**Bug Bounty**: HackerOne (planned)

**Response SLA**:
- Critical: 4 hours
- High: 24 hours
- Medium: 72 hours
- Low: 1 week
