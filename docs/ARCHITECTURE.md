# System Architecture Document - CareerGraph

## 1. Executive Summary

CareerGraph is an enterprise-grade Evidence-Based Career Intelligence, Job Matching & Career Gap Optimization Platform. It bridges the semantic and verification gap between candidate qualifications and job market requirements.

Unlike conventional Applicant Tracking Systems (ATS) that rely on keyword matching or opaque LLM summaries, CareerGraph models career progression as a grounded graph of **Candidates → Evidence → Skills → Projects → Job Requirements → Skill Gaps → Action Plans**.

---

## 2. High-Level System Architecture

The platform operates as a multi-tier modular architecture:

```mermaid
flowchart TD
    subgraph UI ["Frontend (React + TypeScript)"]
        Dash["Dashboard & Candidate Profile"]
        MatchUI["Requirement Coverage & Matching UI"]
        SimUI["What-If Simulator & Optimization"]
        ExpUI["ML Benchmark & Ablation Dashboard"]
    end

    subgraph API ["Backend Gateway & Core (Java / Spring Boot)"]
        Security["Spring Security + JWT"]
        RestAPI["REST Controllers (Candidates, Jobs, Matches, Market)"]
        CoreServices["Domain Services (CandidateService, JobService, GapService)"]
        JPA["Spring Data JPA Repository Layer"]
    end

    subgraph ML ["ML/NLP Service (Python / FastAPI)"]
        Parser["PDF/DOCX Resume & JD Parsers"]
        OntologyEngine["Skill Ontology Graph Engine"]
        EvidenceEngine["Evidence Grounding Classifier"]
        MatchingEngine["Semantic Matcher (TF-IDF, Embeddings, Hybrid)"]
        OptimizationEngine["Action Optimizer (LP & Knapsack Solver)"]
        Validator["Hallucination & Provenance Guardrail"]
        ExpRunner["Evaluation & Ablation Framework"]
    end

    subgraph Storage ["Data Tier"]
        Postgres[(PostgreSQL + pgvector)]
        Redis[(Redis Cache)]
    end

    UI -->|HTTPS / REST| Security
    Security --> RestAPI
    RestAPI --> CoreServices
    CoreServices --> JPA
    JPA --> Postgres
    CoreServices -->|HTTP / JSON| ML
    ML -->|Vector Search| Postgres
    CoreServices -->|Session / Cache| Redis
```

---

## 3. Logical Services & Boundaries

1. **Authentication & User Service**: Handles registration, authentication, JWT tokens, RBAC roles (`CANDIDATE`, `RECRUITER`, `ADMIN`).
2. **Candidate Profile & Provenance Service**: Stores candidate structured records, claims, source documents, sections, and sentence provenance.
3. **Resume Ingestion & Extraction Service**: Converts PDF, DOCX, TXT into clean text chunks, performs Named Entity Recognition (NER), sentence parsing, and claim extraction.
4. **Job Requirement Engine**: Parses job descriptions, extracts structured requirements, categorizes them (Required vs. Preferred), and assigns domain weights.
5. **Skill Ontology Service**: Manages directed skill graphs, synonyms, hierarchical taxonomy (Parent-Child), and prerequisite dependencies.
6. **Evidence Engine**: Grounding extracted claims against skills to generate evidence strength (`DIRECT`, `INDIRECT`, `INFERRED`, `UNSUPPORTED`).
7. **Semantic Matching Engine**: Evaluates evidence against requirements using TF-IDF, Sentence Transformer vector similarity, and hybrid ranking.
8. **Requirement Coverage & Gap Analysis Service**: Classifies each job requirement into `SUPPORTED`, `PARTIALLY_SUPPORTED`, `UNSUPPORTED`, or `UNKNOWN`.
9. **Action Optimizer & What-If Simulator**: Formulates career preparation as a constrained optimization problem (Maximizing coverage gain within available preparation hours).
10. **Job Market Intelligence Service**: Aggregates job requirement co-occurrence metrics and conditional skill probabilities.
11. **Hallucination Control & Guardrail Service**: Ensures candidate claims are strictly grounded in verified evidence.
12. **ML Evaluation & Ablation Engine**: Runs offline benchmarks against golden evaluation datasets and computes metrics (Precision, Recall, MRR, NDCG@K, Hit@K).

---

## 4. Key Architectural Trade-offs & Decisions

### A. Java + Spring Boot for Core vs. Python + FastAPI for ML
- **Decision**: Use Spring Boot for enterprise REST endpoints, transactional database management, authorization, and data ingestion. Use FastAPI for heavy vector operations, NLP pipelines, linear programming optimization, and model evaluation.
- **Rationale**: Combines Java's strict typing, JPA performance, and security infrastructure with Python's rich data science and ML ecosystem (`spacy`, `sentence-transformers`, `scikit-learn`, `pulp`).

### B. PostgreSQL + pgvector vs. Separate Vector Database (e.g. Pinecone/Milvus)
- **Decision**: Utilize PostgreSQL with `pgvector`.
- **Rationale**: Eliminates distributed state sync issues between relational candidate data and vector embeddings. Vector embeddings for skills and job requirements reside in the same transactional database with foreign keys to candidate and job records.

### C. Explicit Evidence Classification vs. Single ATS Score
- **Decision**: Output 4-state requirement coverage (`SUPPORTED`, `PARTIALLY_SUPPORTED`, `UNSUPPORTED`, `UNKNOWN`) alongside dimensional breakdown matrices (Technical, Projects, Experience, Domain).
- **Rationale**: Aggregate scores create opaque heuristics that fail to tell candidates *why* they lack a qualification or *how* to remediate gaps.

---

## 5. Provenance Tracking Model

Every claim extracted from a resume retains full provenance:

```json
{
  "claim_id": "clm_98412",
  "candidate_id": "cand_104",
  "source_document": "Resume_2026_Senior_DE.pdf",
  "section": "Professional Experience",
  "sentence_text": "Architected streaming pipeline processing 2TB/day using Apache Flink and Kafka.",
  "extracted_skill": "Apache Flink",
  "evidence_type": "DIRECT",
  "confidence_score": 0.95
}
```
This guarantees complete auditability for candidate matching and explainable action plans.
