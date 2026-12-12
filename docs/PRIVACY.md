# Privacy Policy

**Effective Date**: January 15, 2024  
**Version**: 1.0  
**Data Controller**: AlgoVerse Team (team@algoverse.dev)

## 1. Data We Collect

### 1.1 Account Information
| Data | Purpose | Legal Basis |
|------|---------|-------------|
| Email address | Account identification, communication | Contract |
| Username | Public profile, mentions | Contract |
| Password hash | Authentication | Contract |
| Full name (optional) | Profile display | Consent |
| Avatar (optional) | Profile display | Consent |
| Role | Authorization | Contract |

### 1.2 Usage Data
| Data | Purpose | Legal Basis |
|------|---------|-------------|
| IP address | Security, abuse prevention | Legitimate Interest |
| Device info (browser, OS) | Analytics, compatibility | Legitimate Interest |
| Feature usage | Product improvement | Legitimate Interest |
| Learning progress | Personalized recommendations | Contract |
| Code executions | Service provision, debugging | Contract |

### 1.3 Content Data
| Data | Purpose | Legal Basis |
|------|---------|-------------|
| Projects (code, descriptions) | Core functionality | Contract |
| Execution runs & traces | Visualization, debugging | Contract |
| Challenge submissions | Assessment, leaderboards | Contract |
| Learning path progress | Certification, recommendations | Contract |
| Comments, annotations | Collaboration | Consent |

### 1.4 Third-Party Data
| Source | Data | Purpose |
|--------|------|---------|
| OAuth providers (Google, GitHub) | Email, name, avatar | Authentication |
| Payment processors | Transaction records | Billing (Premium) |
| Error tracking (Sentry) | Error context | Stability |

## 2. How We Use Your Data

### 2.1 Service Provision
- Account management and authentication
- Code execution and algorithm visualization
- Project storage and versioning
- Real-time collaboration features
- Challenge evaluation and scoring

### 2.2 Personalization
- Algorithm recommendations based on skill level
- Learning path suggestions
- Difficulty adaptation
- Language preferences

### 2.3 Analytics & Improvement
- Aggregate usage statistics (anonymized)
- Performance monitoring
- Feature adoption metrics
- A/B testing (with consent)

### 2.4 Communication
- Transactional emails (verification, password reset, billing)
- Security notifications
- Product updates (opt-in marketing)
- Support responses

## 3. Data Sharing & Disclosure

### 3.1 We Do NOT Sell Your Data
We never sell personal information to third parties.

### 3.2 Service Providers (Processors)
| Provider | Purpose | Location | Safeguards |
|----------|---------|----------|------------|
| Cloud Provider (AWS/GCP) | Hosting, database, storage | US/EU | DPA, SCC |
| Redis Labs / Upstash | Caching, queues | US/EU | DPA, SCC |
| SendGrid / Postmark | Transactional email | US | DPA, SCC |
| Sentry | Error tracking | US | DPA, SCC |
| Vercel / Netlify | Frontend hosting | US/EU | DPA, SCC |

### 3.3 Legal Requirements
We may disclose data if required by law, court order, or to protect rights/safety.

### 3.4 Business Transfers
In merger/acquisition, data transfers with same protections.

### 3.5 Public Data
- Public projects visible to all
- Usernames in leaderboards/challenges
- Anonymized aggregate statistics

## 4. Data Retention

| Data Type | Retention Period | Deletion Trigger |
|-----------|------------------|------------------|
| Account info | Account lifetime + 30 days | Account deletion |
| Projects & code | Account lifetime + 30 days | Account deletion |
| Execution traces | 90 days (auto-prune) | Manual delete or auto |
| Challenge submissions | 2 years | Account deletion |
| Learning progress | Account lifetime | Account deletion |
| Login/security logs | 1 year | Automatic |
| Analytics events | 2 years (anonymized after 30d) | Automatic |
| Backups | 30 days | Automatic rotation |

### 4.1 Right to Erasure
You can request complete account deletion at any time. We will:
1. Verify identity
2. Delete all personal data within 30 days
3. Anonymize contributed content (challenges, public projects)
4. Confirm completion

### 4.2 Exceptions
We may retain data for:
- Legal obligations (tax, compliance)
- Fraud prevention
- Security investigations
- Enforcing terms of service

## 5. Your Rights

Under GDPR, CCPA, and similar laws, you have the right to:

| Right | Description | How to Exercise |
|-------|-------------|-----------------|
| **Access** | Get copy of your data | Settings → Export Data |
| **Rectification** | Correct inaccurate data | Settings → Profile |
| **Erasure** | Delete your data | Settings → Delete Account |
| **Restriction** | Limit processing | Contact support |
| **Portability** | Machine-readable export | Settings → Export Data |
| **Objection** | Object to processing | Settings → Privacy |
| **Automated Decisions** | Human review of AI decisions | Contact support |

### 5.1 Exercising Rights
- **Self-service**: Settings panel in app
- **Email**: privacy@algoverse.dev
- **Response Time**: 30 days (GDPR), 45 days (CCPA)

### 5.2 Children's Privacy
Our service is not directed to children under 13 (16 in EU). We do not knowingly collect children's data. Contact us if you believe we have.

## 6. International Transfers

### 6.1 Data Locations
- **Primary**: EU (Frankfurt) / US (Virginia) based on user region
- **Backups**: Cross-region replication for durability

### 6.2 Transfer Mechanisms
- **EU → US**: Standard Contractual Clauses (SCCs) + supplementary measures
- **Intra-EU**: No transfer restrictions
- **Adequacy Decisions**: Where applicable

### 6.3 Your Choice
During signup, you can select preferred data region (where available).

## 7. Security Measures

### 7.1 Technical
- Encryption in transit (TLS 1.3) and at rest (AES-256)
- Password hashing with Argon2id
- JWT tokens with short expiry + rotation
- Rate limiting and abuse detection
- Regular penetration testing
- Bug bounty program

### 7.2 Organizational
- Data Protection Officer (DPO) appointed
- Privacy by design in development
- Staff training on data protection
- Incident response plan
- Vendor risk assessments

### 7.3 Breach Notification
- **To Authority**: Within 72 hours (GDPR)
- **To Users**: Without undue delay if high risk
- **Content**: Nature, categories, consequences, measures

## 8. Cookies & Tracking

### 8.1 Essential Cookies (No Consent Required)
| Cookie | Purpose | Duration |
|--------|---------|----------|
| `session` | Authentication | Session |
| `csrf_token` | CSRF protection | Session |
| `preferences` | UI preferences | 1 year |

### 8.2 Analytics Cookies (Consent Required)
| Cookie | Provider | Purpose | Duration |
|--------|----------|---------|----------|
| `_ga` | Google Analytics | Usage analytics | 2 years |
| `_gid` | Google Analytics | Session tracking | 24 hours |
| `amplitude_id` | Amplitude | Product analytics | 1 year |

### 8.3 Managing Cookies
- Banner on first visit
- Settings → Privacy → Cookie Preferences
- Browser controls

## 9. AI & Machine Learning

### 9.1 Data Used for AI
- **Training**: Anonymized, aggregated code patterns only
- **Inference**: Your code executed in isolated sandbox
- **No PII** in training data
- **Opt-out**: Available in settings

### 9.2 AI Features
- Code explanation (your code only, not stored)
- Hint generation (ephemeral)
- Bug detection (your code only)
- Learning recommendations (based on your progress)

## 10. Third-Party Links

Our service may link to external sites (documentation, references). We are not responsible for their privacy practices.

## 11. Changes to This Policy

- Material changes: 30-day notice via email and in-app
- Minor changes: Updated effective date
- Version history maintained at `/privacy/history`

## 12. Contact

**Data Protection Officer**: privacy@algoverse.dev  
**Postal Address**: AlgoVerse Team, [Address]  
**Supervisory Authority**: [Your local DPA]

## 13. Definitions

- **Personal Data**: Any information relating to identified/identifiable person
- **Processing**: Any operation on personal data
- **Controller**: Entity determining purposes/means of processing
- **Processor**: Entity processing on behalf of controller
- **DPA**: Data Processing Agreement
- **SCCs**: Standard Contractual Clauses

---

*This policy is part of our Terms of Service. By using AlgoVerse, you agree to this Privacy Policy.*
