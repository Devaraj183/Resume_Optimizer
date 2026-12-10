# Security & Privacy Policy - CareerGraph

## 1. Authentication & Authorization Architecture

CareerGraph enforces strict security control planes:
- **Authentication**: Stateless JSON Web Tokens (JWT) signed with HMAC-SHA512. Tokens expire after 24 hours. Refresh tokens are stored in httpOnly secure cookies.
- **Password Hashing**: BCrypt adaptive hashing with work factor = 12.
- **Role-Based Access Control (RBAC)**:
  - `CANDIDATE`: Access to upload own resumes, view own matching profiles, run what-if simulations, manage target jobs.
  - `RECRUITER`: Access to post job descriptions, view candidate requirement match matrices (with candidate consent).
  - `ADMIN`: Access to ML experiment runners, skill taxonomy management, system metrics.

---

## 2. Hallucination Guardrails & Responsible AI

1. **No System Invention**: The evidence extraction and gap analysis system operates under zero-invention constraints.
2. **Deterministic Verification**: Recommendations are validated against `evidence_type = DIRECT | INDIRECT`. The system strictly prohibits presenting an unlearned skill as existing candidate experience.
3. **Audit Trails**: Every match recommendation links directly to candidate section provenance (`sentence_text`, `section`, `confidence_score`).

---

## 3. Data Protection & File Validation

- **File Upload Security**:
  - Whitelisted MIME types: `application/pdf`, `application/docx`, `text/plain`.
  - Max upload file size: 10 MB.
  - Filename sanitization to prevent path traversal attacks (`../`).
- **SQL Injection Prevention**: All queries utilize Spring Data JPA Parameterized PreparedStatement objects and ORM mappings.
- **Cross-Origin Resource Sharing (CORS)**: Restricted to trusted frontend domain origins configured via environment variables.
- **Secrets Management**: Database credentials, JWT signing keys, and service API keys are supplied strictly through system environment variables (`application.yml` placeholders). Never hardcoded.
