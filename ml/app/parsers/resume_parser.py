"""
Module 1 — Resume Intelligence Parser
ResumeIQ: Evidence-Aware Resume–Job Intelligence Engine

Extracts structured candidate evidence from plain text with full sentence-level
provenance. Each claim retains source_document, section, sentence, and confidence.
"""

import re
from dataclasses import dataclass, field
from typing import List, Dict, Optional, Any


# ── Data model ────────────────────────────────────────────────────────────────

@dataclass
class ResumeClaim:
    claim_id: str
    source_document: str
    section: str
    sentence_text: str
    skills: List[str]
    technologies: List[str]
    has_measurable_outcome: bool
    confidence: float
    raw_sentence: str = ""

    def to_dict(self) -> Dict[str, Any]:
        return {
            "claim_id": self.claim_id,
            "source_document": self.source_document,
            "section": self.section,
            "sentence_text": self.sentence_text,
            "skills": self.skills,
            "technologies": self.technologies,
            "has_measurable_outcome": self.has_measurable_outcome,
            "confidence": self.confidence,
        }


@dataclass
class ResumeParseResult:
    file_name: str
    years_experience: float
    education: List[str]
    certifications: List[str]
    claims: List[ResumeClaim]
    all_skills: List[str]
    sections_found: List[str]

    def to_dict(self) -> Dict[str, Any]:
        return {
            "file_name": self.file_name,
            "years_experience": self.years_experience,
            "education": self.education,
            "certifications": self.certifications,
            "claims": [c.to_dict() for c in self.claims],
            "all_skills": self.all_skills,
            "sections_found": self.sections_found,
        }


# ── Skill / tech vocabulary (canonical names → aliases) ──────────────────────

TECH_ALIASES: Dict[str, List[str]] = {
    "Java": ["java 17", "java 11", "java 8", "core java", "jvm"],
    "Python": ["python 3", "python3", "py"],
    "Spring Boot": ["springboot", "spring boot", "spring framework", "spring data"],
    "FastAPI": ["fast api", "fastapi"],
    "Django": ["django rest framework", "drf"],
    "Flask": ["flask"],
    "React": ["reactjs", "react.js"],
    "TypeScript": ["ts", "typescript"],
    "JavaScript": ["js", "javascript", "node.js", "nodejs"],
    "PostgreSQL": ["postgres", "pg", "postgresql"],
    "MySQL": ["mysql"],
    "MongoDB": ["mongo", "mongodb"],
    "Redis": ["redis cache", "redis"],
    "Apache Kafka": ["kafka", "kafka streams"],
    "Docker": ["docker compose", "docker container", "containerization"],
    "Kubernetes": ["k8s", "kubernetes"],
    "AWS": ["amazon web services", "aws ec2", "aws s3", "aws lambda", "aws ecs"],
    "GCP": ["google cloud", "gcp"],
    "Azure": ["microsoft azure"],
    "REST API": ["rest apis", "restful api", "rest service", "http apis", "rest endpoint"],
    "GraphQL": ["graphql"],
    "gRPC": ["grpc"],
    "PyTorch": ["pytorch", "torch"],
    "TensorFlow": ["tensorflow", "tf"],
    "Scikit-Learn": ["sklearn", "scikit-learn", "scikit learn"],
    "Pandas": ["pandas"],
    "NumPy": ["numpy"],
    "SQL": ["sql", "relational database"],
    "JWT": ["json web token", "jwt"],
    "OAuth": ["oauth2", "oauth"],
    "CI/CD": ["ci/cd", "github actions", "jenkins", "gitlab ci"],
    "Git": ["git", "github", "gitlab", "version control"],
    "Linux": ["linux", "unix", "bash", "shell scripting"],
    "Machine Learning": ["ml", "machine learning"],
    "Deep Learning": ["deep learning", "dl", "neural network"],
    "NLP": ["nlp", "natural language processing"],
}

# Build reverse lookup: alias → canonical
_ALIAS_TO_CANONICAL: Dict[str, str] = {}
for canonical, aliases in TECH_ALIASES.items():
    _ALIAS_TO_CANONICAL[canonical.lower()] = canonical
    for alias in aliases:
        _ALIAS_TO_CANONICAL[alias.lower()] = canonical

SECTION_PATTERNS: Dict[str, List[str]] = {
    "EXPERIENCE":    [r"experience", r"employment", r"work history", r"professional experience", r"work experience"],
    "PROJECTS":      [r"projects?", r"key projects?", r"technical projects?", r"personal projects?"],
    "EDUCATION":     [r"education", r"academic", r"degree", r"university", r"college"],
    "SKILLS":        [r"skills?", r"technical skills?", r"competencies", r"technologies", r"tech stack"],
    "CERTIFICATIONS":[r"certif", r"licenses?", r"credentials?"],
    "ACHIEVEMENTS":  [r"achievements?", r"awards?", r"honors?", r"accomplishments?"],
    "INTERNSHIPS":   [r"internship", r"intern", r"trainee"],
    "SUMMARY":       [r"summary", r"objective", r"profile", r"about"],
}

ACTION_VERBS = re.compile(
    r"\b(built|developed|designed|architected|implemented|engineered|created|deployed|"
    r"optimized|scaled|reduced|increased|improved|led|managed|contributed|integrated|"
    r"delivered|launched|maintained|automated|migrated|refactored|analyzed|modeled|"
    r"trained|fine-tuned|evaluated|published|researched|proposed)\b",
    re.IGNORECASE,
)

METRIC_PATTERN = re.compile(
    r"\d+[\s]*(ms|sec|seconds|min|hours|%|x|tb|gb|mb|kb|k|m|requests?|users?|transactions?)"
    r"|\$\d+|\d+\+?\s*(years?|months?)",
    re.IGNORECASE,
)

DEGREE_PATTERN = re.compile(
    r"\b(b\.?s\.?c?\.?|m\.?s\.?c?\.?|b\.?tech|m\.?tech|phd|bachelor|master|diploma|"
    r"associate|b\.e\.|m\.e\.|b\.a\.|m\.a\.)\b",
    re.IGNORECASE,
)

CERT_PATTERN = re.compile(
    r"\b(aws certified|google certified|microsoft certified|oracle certified|"
    r"pmp|cpa|cfa|gcp professional|azure|scrum master|kubernetes certified|ckad|cka)\b",
    re.IGNORECASE,
)


def _extract_techs_from_text(text: str) -> List[str]:
    """Return canonical technology names found in text."""
    found = set()
    text_lower = text.lower()
    for alias, canonical in _ALIAS_TO_CANONICAL.items():
        pattern = r'\b' + re.escape(alias) + r'\b'
        if re.search(pattern, text_lower):
            found.add(canonical)
    return sorted(found)


class ResumeParser:
    """
    Parses plain-text resume content into structured ResumeClaim objects.
    Every claim retains full sentence-level provenance.
    """

    def parse(self, file_name: str, raw_text: str) -> ResumeParseResult:
        sections = self._segment_sections(raw_text)
        claims, all_techs = self._extract_claims(file_name, sections)
        education = self._extract_education(sections)
        certifications = self._extract_certifications(sections)
        years_exp = self._estimate_years(raw_text)

        return ResumeParseResult(
            file_name=file_name,
            years_experience=years_exp,
            education=education,
            certifications=certifications,
            claims=claims,
            all_skills=sorted(set(all_techs)),
            sections_found=list(sections.keys()),
        )

    # ── Section segmentation ──────────────────────────────────────────────────

    def _segment_sections(self, text: str) -> Dict[str, List[str]]:
        lines = text.split("\n")
        sections: Dict[str, List[str]] = {"GENERAL": []}
        current = "GENERAL"

        for line in lines:
            stripped = line.strip()
            if not stripped:
                continue
            matched = self._classify_header(stripped)
            if matched:
                current = matched
                if current not in sections:
                    sections[current] = []
            else:
                sections[current].append(stripped)

        return sections

    def _classify_header(self, line: str) -> Optional[str]:
        """Return section type if line looks like a section header."""
        if len(line.split()) > 8:   # too many words → not a header
            return None
        for sec_type, patterns in SECTION_PATTERNS.items():
            for pat in patterns:
                if re.search(rf"^(#+|\d+\.|\*|-)?\s*{pat}\s*:?\s*$", line, re.IGNORECASE):
                    return sec_type
        return None

    # ── Claim extraction ─────────────────────────────────────────────────────

    def _extract_claims(
        self,
        file_name: str,
        sections: Dict[str, List[str]],
    ) -> tuple[List[ResumeClaim], List[str]]:
        claims: List[ResumeClaim] = []
        all_techs: List[str] = []
        counter = 0

        for section, lines in sections.items():
            block = " ".join(lines)
            # Split into sentences
            sentences = re.split(r'(?<=[.!?])\s+|(?<=\n)•\s*|(?<=\n)-\s*', block)

            for sentence in sentences:
                sentence = sentence.strip().lstrip("-•*·").strip()
                if len(sentence) < 12:
                    continue

                techs = _extract_techs_from_text(sentence)
                if not techs and section not in ("SKILLS", "CERTIFICATIONS", "EDUCATION"):
                    continue   # no recognisable tech → skip

                has_metric = bool(METRIC_PATTERN.search(sentence))
                has_action = bool(ACTION_VERBS.search(sentence))

                # Confidence heuristic (deterministic, no randomness)
                confidence = 0.75
                if has_action:
                    confidence += 0.10
                if has_metric:
                    confidence += 0.10
                if section in ("EXPERIENCE", "PROJECTS", "INTERNSHIPS"):
                    confidence += 0.05
                confidence = min(0.99, confidence)

                all_techs.extend(techs)
                counter += 1
                claims.append(ResumeClaim(
                    claim_id=f"claim_{counter:04d}",
                    source_document=file_name,
                    section=section,
                    sentence_text=sentence,
                    skills=self._skills_from_techs(techs),
                    technologies=techs,
                    has_measurable_outcome=has_metric,
                    confidence=round(confidence, 3),
                    raw_sentence=sentence,
                ))

        return claims, all_techs

    def _skills_from_techs(self, techs: List[str]) -> List[str]:
        """Map specific tech names to broader skill categories."""
        skill_map = {
            "Spring Boot": "Backend Development",
            "FastAPI": "Backend Development",
            "Django": "Backend Development",
            "Flask": "Backend Development",
            "React": "Frontend Development",
            "TypeScript": "Frontend Development",
            "JavaScript": "Frontend Development",
            "PostgreSQL": "Database Engineering",
            "MySQL": "Database Engineering",
            "MongoDB": "Database Engineering",
            "Redis": "Caching",
            "Apache Kafka": "Event Streaming",
            "Docker": "Containerization",
            "Kubernetes": "Container Orchestration",
            "AWS": "Cloud Infrastructure",
            "GCP": "Cloud Infrastructure",
            "Azure": "Cloud Infrastructure",
            "REST API": "API Design",
            "GraphQL": "API Design",
            "PyTorch": "Machine Learning",
            "TensorFlow": "Machine Learning",
            "Scikit-Learn": "Machine Learning",
            "Machine Learning": "Machine Learning",
            "NLP": "Natural Language Processing",
        }
        skills = set()
        for tech in techs:
            if tech in skill_map:
                skills.add(skill_map[tech])
        return sorted(skills)

    # ── Education & certifications ────────────────────────────────────────────

    def _extract_education(self, sections: Dict[str, List[str]]) -> List[str]:
        edu_lines = sections.get("EDUCATION", [])
        degrees = []
        for line in edu_lines:
            if DEGREE_PATTERN.search(line):
                degrees.append(line.strip())
        return degrees

    def _extract_certifications(self, sections: Dict[str, List[str]]) -> List[str]:
        cert_lines = sections.get("CERTIFICATIONS", [])
        certs = []
        for line in cert_lines:
            if CERT_PATTERN.search(line):
                certs.append(line.strip())
        return certs

    # ── Years of experience estimation ────────────────────────────────────────

    def _estimate_years(self, text: str) -> float:
        years = [int(y) for y in re.findall(r"\b(20\d{2}|19\d{2})\b", text)]
        if len(years) >= 2:
            diff = max(years) - min(years)
            if 0 < diff <= 40:
                return float(diff)
        return 2.0
