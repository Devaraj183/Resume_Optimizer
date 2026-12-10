# Database Schema & Data Architecture - CareerGraph

## 1. Relational Schema Design (PostgreSQL + pgvector)

CareerGraph uses PostgreSQL with the `pgvector` extension for storing structured entity records and vector embeddings.

```
                    +-------------------+
                    |       users       |
                    +---------+---------+
                              | 1
                              |
                              | 1
                    +---------v---------+
                    | candidate_profiles|
                    +---------+---------+
                              |
             +----------------+----------------+
             | 1                               | 1
             v                                 v
   +---------+---------+             +---------+---------+
   |      resumes      |             | candidate_claims  |
   +---------+---------+             +---------+---------+
             | 1                               | 1
             v                                 v
   +---------+---------+             +---------+---------+
   |  resume_sections  |             |     evidence      |
   +-------------------+             +---------+---------+
                                               | *
                                               v
                                     +---------+---------+
                                     |      skills       |
                                     +---------+---------+
                                               | 1
                                               v
                                     +---------+---------+
                                     |skill_relationships|
                                     +-------------------+
```

---

## 2. DDL Table Specifications

```sql
-- Enable vector extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS vector;

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'CANDIDATE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Candidate Profiles
CREATE TABLE candidate_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    headline VARCHAR(255),
    summary TEXT,
    years_of_experience NUMERIC(4, 1) DEFAULT 0.0,
    location VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Resumes
CREATE TABLE resumes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID NOT NULL REFERENCES candidate_profiles(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    raw_text TEXT NOT NULL,
    parsing_status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Resume Sections
CREATE TABLE resume_sections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    resume_id UUID NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
    section_type VARCHAR(50) NOT NULL, -- EXPERIENCE, EDUCATION, PROJECTS, SKILLS
    header_text VARCHAR(255),
    content TEXT NOT NULL,
    sequence_order INT NOT NULL
);

-- Skills Ontology
CREATE TABLE skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(50) NOT NULL, -- BACKEND, DATA_ENGINEERING, ML, CLOUD, FRONTEND
    description TEXT,
    embedding vector(768)
);

-- Skill Relationships
CREATE TABLE skill_relationships (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    target_skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    relationship_type VARCHAR(50) NOT NULL, -- PARENT_OF, PREREQUISITE_FOR, SYNONYM_OF, RELATED_TO
    weight NUMERIC(3, 2) DEFAULT 1.0,
    CONSTRAINT unique_rel UNIQUE (source_skill_id, target_skill_id, relationship_type)
);

-- Candidate Claims (with Provenance)
CREATE TABLE candidate_claims (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID NOT NULL REFERENCES candidate_profiles(id) ON DELETE CASCADE,
    resume_id UUID REFERENCES resumes(id) ON DELETE SET NULL,
    source_section VARCHAR(100) NOT NULL,
    sentence_text TEXT NOT NULL,
    extracted_skill_name VARCHAR(100),
    confidence_score NUMERIC(4, 3) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Grounded Evidence
CREATE TABLE evidence (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID NOT NULL REFERENCES candidate_profiles(id) ON DELETE CASCADE,
    claim_id UUID REFERENCES candidate_claims(id) ON DELETE CASCADE,
    skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    evidence_type VARCHAR(50) NOT NULL, -- DIRECT, INDIRECT, INFERRED, UNSUPPORTED
    verification_status VARCHAR(50) NOT NULL DEFAULT 'VERIFIED',
    strength_score NUMERIC(4, 3) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Jobs
CREATE TABLE jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    company VARCHAR(255) NOT NULL,
    location VARCHAR(100),
    description TEXT NOT NULL,
    min_years_experience NUMERIC(4, 1),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Job Requirements
CREATE TABLE job_requirements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    skill_id UUID REFERENCES skills(id) ON DELETE SET NULL,
    raw_requirement_text TEXT NOT NULL,
    category VARCHAR(50) NOT NULL,
    importance VARCHAR(50) NOT NULL DEFAULT 'MEDIUM', -- HIGH, MEDIUM, LOW
    requirement_type VARCHAR(50) NOT NULL DEFAULT 'REQUIRED', -- REQUIRED, PREFERRED
    required_years NUMERIC(4, 1),
    embedding vector(768)
);

-- Matches
CREATE TABLE candidate_job_matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID NOT NULL REFERENCES candidate_profiles(id) ON DELETE CASCADE,
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    overall_match_score NUMERIC(4, 3) NOT NULL,
    supported_count INT NOT NULL DEFAULT 0,
    partially_supported_count INT NOT NULL DEFAULT 0,
    unsupported_count INT NOT NULL DEFAULT 0,
    match_payload JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Recommendations & Actions
CREATE TABLE career_actions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID NOT NULL REFERENCES candidate_profiles(id) ON DELETE CASCADE,
    job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
    target_skill_id UUID REFERENCES skills(id) ON DELETE SET NULL,
    action_type VARCHAR(50) NOT NULL, -- BUILD_PROJECT, LEARN_SKILL, CERTIFICATION, REWRITE_RESUME
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    estimated_hours INT NOT NULL,
    expected_coverage_impact NUMERIC(4, 3) NOT NULL,
    status VARCHAR(50) DEFAULT 'PROPOSED'
);

-- Experiments
CREATE TABLE experiments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    experiment_name VARCHAR(100) NOT NULL,
    model_version VARCHAR(50) NOT NULL,
    precision_at_k NUMERIC(4, 3),
    recall_at_k NUMERIC(4, 3),
    mrr NUMERIC(4, 3),
    ndcg_at_k NUMERIC(4, 3),
    latency_ms INT,
    config_json JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexing for high-performance vector search & queries
CREATE INDEX idx_skills_embedding ON skills USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX idx_job_req_embedding ON job_requirements USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX idx_claims_candidate ON candidate_claims(candidate_id);
CREATE INDEX idx_evidence_candidate ON evidence(candidate_id);
CREATE INDEX idx_job_req_job ON job_requirements(job_id);
```
