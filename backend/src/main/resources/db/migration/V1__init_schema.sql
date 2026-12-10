-- ResumeIQ Initial PostgreSQL Schema Migration

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'CANDIDATE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS candidate_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    headline VARCHAR(255),
    summary TEXT,
    years_of_experience NUMERIC(4, 1) DEFAULT 0.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS resumes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID NOT NULL REFERENCES candidate_profiles(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    raw_text TEXT NOT NULL,
    parsing_status VARCHAR(50) NOT NULL DEFAULT 'COMPLETED',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS candidate_claims (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID NOT NULL REFERENCES candidate_profiles(id) ON DELETE CASCADE,
    resume_id UUID REFERENCES resumes(id) ON DELETE SET NULL,
    source_section VARCHAR(100) NOT NULL,
    sentence_text TEXT NOT NULL,
    skills_json TEXT,
    technologies_json TEXT,
    has_measurable_outcome BOOLEAN DEFAULT FALSE,
    confidence_score NUMERIC(4, 3) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(50) NOT NULL,
    description TEXT
);

CREATE TABLE IF NOT EXISTS evidence (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID NOT NULL REFERENCES candidate_profiles(id) ON DELETE CASCADE,
    claim_id UUID REFERENCES candidate_claims(id) ON DELETE CASCADE,
    skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    evidence_type VARCHAR(50) NOT NULL,
    strength_score NUMERIC(4, 3) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    company VARCHAR(255) NOT NULL,
    location VARCHAR(100),
    description TEXT NOT NULL,
    min_years_experience NUMERIC(4, 1),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS job_requirements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    skill_name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    importance VARCHAR(50) NOT NULL DEFAULT 'MEDIUM',
    requirement_type VARCHAR(50) NOT NULL DEFAULT 'REQUIRED',
    raw_sentence TEXT
);

CREATE TABLE IF NOT EXISTS candidate_job_matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID NOT NULL REFERENCES candidate_profiles(id) ON DELETE CASCADE,
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    overall_match_score NUMERIC(4, 3) NOT NULL,
    supported_count INT NOT NULL DEFAULT 0,
    partially_supported_count INT NOT NULL DEFAULT 0,
    unsupported_count INT NOT NULL DEFAULT 0,
    match_payload_json TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed initial skills
INSERT INTO skills (id, name, category, description) VALUES
(gen_random_uuid(), 'Java', 'BACKEND', 'Core JVM Programming Language'),
(gen_random_uuid(), 'Spring Boot', 'BACKEND', 'Java Microservices Framework'),
(gen_random_uuid(), 'Python', 'BACKEND', 'Data Science & Backend Language'),
(gen_random_uuid(), 'FastAPI', 'BACKEND', 'High Performance Python Web Framework'),
(gen_random_uuid(), 'PostgreSQL', 'DATABASE', 'Advanced Relational Database'),
(gen_random_uuid(), 'Apache Kafka', 'DATA_ENGINEERING', 'Distributed Event Streaming Platform'),
(gen_random_uuid(), 'Docker', 'CLOUD_DEVOPS', 'Software Containerization Platform'),
(gen_random_uuid(), 'AWS', 'CLOUD_DEVOPS', 'Amazon Web Services Cloud Infrastructure')
ON CONFLICT (name) DO NOTHING;
