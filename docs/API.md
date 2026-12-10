# REST API Documentation - CareerGraph

Base URL: `http://localhost:8080/api/v1`

---

## 1. Authentication Service (`/auth`)

### `POST /auth/register`
Registers a new candidate or recruiter account.
- **Request Body**:
  ```json
  {
    "email": "alex.dev@example.com",
    "password": "SecurePassword123!",
    "fullName": "Alex Rivera",
    "role": "CANDIDATE"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "tokenType": "Bearer",
    "userId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "email": "alex.dev@example.com",
    "role": "CANDIDATE"
  }
  ```

### `POST /auth/login`
Authenticates user and generates JWT token.
- **Request Body**:
  ```json
  {
    "email": "alex.dev@example.com",
    "password": "SecurePassword123!"
  }
  ```
- **Response (200 OK)**: JwtResponse DTO.

---

## 2. Resumes & Profiles (`/resumes` & `/candidates`)

### `POST /resumes/upload`
Uploads resume file (PDF, DOCX, TXT) and triggers parsing pipeline.
- **Form Data**: `file` (Multipart file), `candidateId` (UUID string)
- **Response (202 Accepted)**:
  ```json
  {
    "resumeId": "res_88291a",
    "candidateId": "cand_104",
    "fileName": "Alex_Rivera_Resume.pdf",
    "status": "PROCESSING",
    "message": "Resume uploaded successfully and queued for extraction."
  }
  ```

### `GET /candidates/{id}/profile`
Fetches structured candidate profile including extracted claims with provenance.
- **Response (200 OK)**:
  ```json
  {
    "candidateId": "cand_104",
    "fullName": "Alex Rivera",
    "yearsExperience": 4.5,
    "claims": [
      {
        "claimId": "clm_101",
        "section": "Projects",
        "sentence": "Built high-throughput REST services using FastAPI and PostgreSQL.",
        "skill": "FastAPI",
        "evidenceType": "DIRECT",
        "confidence": 0.94
      }
    ]
  }
  ```

---

## 3. Job Description Processing (`/jobs`)

### `POST /jobs`
Creates a job posting and extracts requirement structure.
- **Request Body**:
  ```json
  {
    "title": "Senior Backend Engineer",
    "company": "TechCorp Solutions",
    "location": "Remote / San Francisco",
    "minYearsExperience": 5.0,
    "description": "We are seeking a Senior Backend Engineer proficient in Java, Spring Boot, microservices architecture, and AWS."
  }
  ```
- **Response (201 Created)**: Job summary object with extracted requirements list.

### `GET /jobs/{id}/requirements`
Fetches structured job requirements categorized by skill type, importance, and requirement type.

---

## 4. Requirement Matching & Gap Analysis (`/matches` & `/gaps`)

### `POST /matches/evaluate`
Executes semantic matching engine for a candidate against a target job.
- **Request Body**:
  ```json
  {
    "candidateId": "cand_104",
    "jobId": "job_502",
    "matcherBaseline": "HYBRID_RANKER"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "candidateId": "cand_104",
    "jobId": "job_502",
    "overallMatchScore": 0.785,
    "coverageBreakdown": {
      "supported": ["FastAPI", "PostgreSQL", "REST API", "Docker"],
      "partiallySupported": ["AWS", "Microservices"],
      "unsupported": ["Spring Boot", "Kafka"],
      "unknown": []
    },
    "requirementsMatrix": [
      {
        "requirement": "Spring Boot",
        "category": "BACKEND",
        "importance": "HIGH",
        "status": "UNSUPPORTED",
        "score": 0.120,
        "explanation": "No direct or indirect evidence of Spring Boot framework was found in candidate project claims.",
        "provenance": null
      }
    ]
  }
  ```

---

## 5. What-If Simulator & Action Optimization (`/simulations` & `/actions`)

### `POST /simulations/what-if`
Simulates the addition of new skills or projects to candidate profile and computes delta coverage.
- **Request Body**:
  ```json
  {
    "candidateId": "cand_104",
    "jobId": "job_502",
    "simulatedSkills": ["Spring Boot", "Kafka"],
    "simulatedProjects": [
      {
        "title": "E-Commerce Microservices",
        "techStack": ["Spring Boot", "Apache Kafka", "PostgreSQL"]
      }
    ]
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "originalScore": 0.785,
    "simulatedScore": 0.915,
    "scoreDelta": 0.130,
    "newlySupportedRequirements": ["Spring Boot", "Kafka"],
    "remainingGaps": ["AWS Security Hub"]
  }
  ```

### `POST /actions/optimize`
Runs Integer Linear Programming optimization to maximize requirement coverage under available preparation hours constraint.
- **Request Body**:
  ```json
  {
    "candidateId": "cand_104",
    "jobId": "job_502",
    "availableHours": 40
  }
  ```

---

## 6. Job Market Intelligence (`/market`)

### `GET /market/co-occurrence`
Returns skill co-occurrence graph matrix across target job domain.

### `GET /market/demand-trends`
Returns demand frequencies for skills across all stored job postings.
