"""
Module 1 — Job Description Intelligence Parser
ResumeIQ: Evidence-Aware Resume–Job Intelligence Engine

Extracts structured requirements from job description text.
Each requirement retains importance, required/preferred classification,
domain category, and the originating sentence.
"""

import re
from dataclasses import dataclass, field
from typing import List, Dict, Optional, Any


# ── Data model ────────────────────────────────────────────────────────────────

@dataclass
class JobRequirementItem:
    req_id: str
    skill: str
    category: str
    importance: str          # HIGH | MEDIUM | LOW
    requirement_type: str    # REQUIRED | PREFERRED
    required_years: Optional[float]
    raw_sentence: str

    def to_dict(self) -> Dict[str, Any]:
        return {
            "req_id": self.req_id,
            "skill": self.skill,
            "category": self.category,
            "importance": self.importance,
            "requirement_type": self.requirement_type,
            "required_years": self.required_years,
            "raw_sentence": self.raw_sentence,
        }


@dataclass
class JobParseResult:
    job_title: str
    requirements: List[JobRequirementItem]
    required_skills: List[str]
    preferred_skills: List[str]
    min_years_experience: Optional[float]
    education_requirement: Optional[str]
    domain_keywords: List[str]

    def to_dict(self) -> Dict[str, Any]:
        return {
            "job_title": self.job_title,
            "requirements": [r.to_dict() for r in self.requirements],
            "required_skills": self.required_skills,
            "preferred_skills": self.preferred_skills,
            "min_years_experience": self.min_years_experience,
            "education_requirement": self.education_requirement,
            "domain_keywords": self.domain_keywords,
        }


# ── Vocabulary (same canonical names as resume_parser) ───────────────────────

TECH_CANONICAL: Dict[str, str] = {
    "java 17": "Java", "java 11": "Java", "java 8": "Java",
    "core java": "Java", "jvm": "Java", "java": "Java",
    "python 3": "Python", "python3": "Python", "python": "Python",
    "springboot": "Spring Boot", "spring boot": "Spring Boot",
    "spring framework": "Spring Boot", "spring data": "Spring Boot",
    "spring mvc": "Spring Boot",
    "fast api": "FastAPI", "fastapi": "FastAPI",
    "django": "Django", "drf": "Django",
    "flask": "Flask",
    "reactjs": "React", "react.js": "React", "react": "React",
    "typescript": "TypeScript", "ts": "TypeScript",
    "javascript": "JavaScript", "nodejs": "JavaScript", "node.js": "JavaScript",
    "postgresql": "PostgreSQL", "postgres": "PostgreSQL", "pg": "PostgreSQL",
    "mysql": "MySQL",
    "mongodb": "MongoDB", "mongo": "MongoDB",
    "redis": "Redis",
    "apache kafka": "Apache Kafka", "kafka": "Apache Kafka",
    "docker compose": "Docker", "docker": "Docker", "containerization": "Docker",
    "kubernetes": "Kubernetes", "k8s": "Kubernetes",
    "amazon web services": "AWS", "aws": "AWS",
    "google cloud": "GCP", "gcp": "GCP",
    "microsoft azure": "Azure", "azure": "Azure",
    "rest apis": "REST API", "restful api": "REST API",
    "rest api": "REST API", "rest": "REST API",
    "graphql": "GraphQL",
    "grpc": "gRPC",
    "pytorch": "PyTorch", "torch": "PyTorch",
    "tensorflow": "TensorFlow",
    "sklearn": "Scikit-Learn", "scikit-learn": "Scikit-Learn",
    "scikit learn": "Scikit-Learn",
    "sql": "SQL",
    "jwt": "JWT", "json web token": "JWT",
    "oauth2": "OAuth", "oauth": "OAuth",
    "ci/cd": "CI/CD", "github actions": "CI/CD",
    "jenkins": "CI/CD", "gitlab ci": "CI/CD",
    "git": "Git", "github": "Git", "gitlab": "Git",
    "linux": "Linux", "unix": "Linux", "bash": "Linux",
    "machine learning": "Machine Learning", "ml": "Machine Learning",
    "deep learning": "Deep Learning", "neural network": "Deep Learning",
    "nlp": "NLP", "natural language processing": "NLP",
    "microservices": "Microservices", "microservice": "Microservices",
}

CATEGORY_MAP: Dict[str, str] = {
    "Java": "BACKEND", "Spring Boot": "BACKEND", "FastAPI": "BACKEND",
    "Django": "BACKEND", "Flask": "BACKEND", "Python": "BACKEND",
    "TypeScript": "FRONTEND", "JavaScript": "FRONTEND", "React": "FRONTEND",
    "PostgreSQL": "DATABASE", "MySQL": "DATABASE", "MongoDB": "DATABASE",
    "Redis": "DATABASE", "SQL": "DATABASE",
    "Apache Kafka": "DATA_ENGINEERING", "Microservices": "ARCHITECTURE",
    "Docker": "DEVOPS", "Kubernetes": "DEVOPS", "CI/CD": "DEVOPS",
    "AWS": "CLOUD", "GCP": "CLOUD", "Azure": "CLOUD",
    "PyTorch": "ML_AI", "TensorFlow": "ML_AI", "Scikit-Learn": "ML_AI",
    "Machine Learning": "ML_AI", "Deep Learning": "ML_AI", "NLP": "ML_AI",
    "REST API": "API", "GraphQL": "API", "gRPC": "API",
    "JWT": "SECURITY", "OAuth": "SECURITY",
    "Git": "TOOLING", "Linux": "TOOLING",
}

# Phrases that signal preference (not strict requirement)
PREFERRED_SIGNALS = re.compile(
    r"\b(nice to have|preferred|plus|a plus|bonus|advantage|optional|"
    r"desirable|familiarity|exposure to|knowledge of)\b",
    re.IGNORECASE,
)

# Phrases that signal HIGH importance
HIGH_IMPORTANCE_SIGNALS = re.compile(
    r"\b(must have|required|essential|core|expert|strong|proven|"
    r"minimum|at least|solid|mandatory|deep knowledge)\b",
    re.IGNORECASE,
)

YEARS_PATTERN = re.compile(r"(\d+)\+?\s*years?", re.IGNORECASE)
EDU_PATTERN = re.compile(
    r"\b(bachelor|master|phd|b\.?s\.?|m\.?s\.?|b\.?tech|m\.?tech|"
    r"computer science|engineering|information technology)\b",
    re.IGNORECASE,
)


def _canonicalize(token: str) -> Optional[str]:
    return TECH_CANONICAL.get(token.lower().strip())


class JobParser:
    """
    Parses job description text into structured JobRequirementItem objects.
    """

    def parse(self, job_title: str, description: str) -> JobParseResult:
        sentences = self._split_sentences(description)
        requirements: List[JobRequirementItem] = []
        seen_skills: Dict[str, JobRequirementItem] = {}   # canonical → highest-priority req

        for sentence in sentences:
            found_techs = self._extract_techs(sentence)
            if not found_techs:
                continue

            is_preferred = bool(PREFERRED_SIGNALS.search(sentence))
            req_type = "PREFERRED" if is_preferred else "REQUIRED"
            importance = self._score_importance(sentence, req_type)
            years_req = self._extract_years(sentence)

            for tech in found_techs:
                if tech in seen_skills:
                    # Upgrade importance if a later sentence classifies it higher
                    existing = seen_skills[tech]
                    if importance == "HIGH" and existing.importance != "HIGH":
                        existing.importance = "HIGH"
                    continue

                req_id = f"req_{len(requirements) + 1:03d}"
                item = JobRequirementItem(
                    req_id=req_id,
                    skill=tech,
                    category=CATEGORY_MAP.get(tech, "GENERAL"),
                    importance=importance,
                    requirement_type=req_type,
                    required_years=years_req,
                    raw_sentence=sentence.strip(),
                )
                requirements.append(item)
                seen_skills[tech] = item

        # Sort: required HIGH first
        requirements.sort(key=lambda r: (
            0 if r.requirement_type == "REQUIRED" else 1,
            0 if r.importance == "HIGH" else (1 if r.importance == "MEDIUM" else 2),
        ))

        required_skills = [r.skill for r in requirements if r.requirement_type == "REQUIRED"]
        preferred_skills = [r.skill for r in requirements if r.requirement_type == "PREFERRED"]
        min_years = self._global_min_years(description)
        education = self._extract_education(description)
        domain_kws = self._extract_domain_keywords(description)

        return JobParseResult(
            job_title=job_title,
            requirements=requirements,
            required_skills=required_skills,
            preferred_skills=preferred_skills,
            min_years_experience=min_years,
            education_requirement=education,
            domain_keywords=domain_kws,
        )

    # ── Helpers ───────────────────────────────────────────────────────────────

    def _split_sentences(self, text: str) -> List[str]:
        # Split on sentence boundaries, newlines, bullets
        parts = re.split(r'(?<=[.!?])\s+|[\n\r]+', text)
        cleaned = []
        for p in parts:
            p = p.strip().lstrip("-•*·").strip()
            if len(p) > 8:
                cleaned.append(p)
        return cleaned

    def _extract_techs(self, sentence: str) -> List[str]:
        found = set()
        s = sentence.lower()
        for alias, canonical in TECH_CANONICAL.items():
            if re.search(r'\b' + re.escape(alias) + r'\b', s):
                found.add(canonical)
        return list(found)

    def _score_importance(self, sentence: str, req_type: str) -> str:
        if HIGH_IMPORTANCE_SIGNALS.search(sentence):
            return "HIGH"
        if req_type == "PREFERRED":
            return "LOW"
        return "MEDIUM"

    def _extract_years(self, sentence: str) -> Optional[float]:
        m = YEARS_PATTERN.search(sentence)
        if m:
            return float(m.group(1))
        return None

    def _global_min_years(self, text: str) -> Optional[float]:
        matches = [float(m) for m in YEARS_PATTERN.findall(text)]
        return min(matches) if matches else None

    def _extract_education(self, text: str) -> Optional[str]:
        m = EDU_PATTERN.search(text)
        if m:
            # Return surrounding context (up to 80 chars)
            start = max(0, m.start() - 20)
            end = min(len(text), m.end() + 60)
            return text[start:end].strip()
        return None

    def _extract_domain_keywords(self, text: str) -> List[str]:
        DOMAINS = ["fintech", "e-commerce", "healthcare", "saas", "enterprise",
                   "banking", "logistics", "edtech", "security", "data platform",
                   "real-time", "distributed systems", "big data", "analytics"]
        found = []
        text_l = text.lower()
        for kw in DOMAINS:
            if kw in text_l:
                found.append(kw)
        return found
