"""
Module 2 — Evidence-Aware ML Matching Engine
ResumeIQ: Evidence-Aware Resume–Job Intelligence Engine

Three-level matching:
  Level 1: Lexical (TF-IDF / BM25 approximation)
  Level 2: Semantic (Sentence Transformer cosine similarity)
  Level 3: Evidence-aware hybrid ranker

The final score is a configurable weighted combination. Formula is transparent
and documented; no logic is hidden inside an LLM prompt.

Coverage states:
  UNSUPPORTED   score < 0.30
  PARTIAL       0.30 <= score < 0.65
  SUPPORTED     0.65 <= score < 0.82
  STRONG        score >= 0.82  AND evidence_type in {DIRECT, INDIRECT}
"""

from __future__ import annotations

import math
import re
from dataclasses import dataclass, field
from typing import List, Dict, Optional, Any

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.config import config
from app.ontology.skill_ontology import SkillOntology
from app.evidence.evidence_engine import EvidenceEngine, EvidenceResult


# ── Thresholds & state ────────────────────────────────────────────────────────

COVERAGE_STATES = {
    "STRONG":      (0.82, 1.01),
    "SUPPORTED":   (0.65, 0.82),
    "PARTIAL":     (0.30, 0.65),
    "UNSUPPORTED": (0.00, 0.30),
}


def _coverage_state(score: float, evidence_type: str) -> str:
    if score >= 0.82 and evidence_type in ("DIRECT", "INDIRECT"):
        return "STRONG"
    if score >= 0.65:
        return "SUPPORTED"
    if score >= 0.30:
        return "PARTIAL"
    return "UNSUPPORTED"


# ── Result data class ─────────────────────────────────────────────────────────

@dataclass
class RequirementMatchResult:
    req_id: str
    skill: str
    category: str
    importance: str
    requirement_type: str

    # Level scores (0..1)
    lexical_score: float
    semantic_score: float
    evidence_strength: float
    prerequisite_score: float

    # Final composite
    final_score: float
    coverage_state: str    # STRONG | SUPPORTED | PARTIAL | UNSUPPORTED

    # Provenance
    evidence_type: str     # DIRECT | INDIRECT | INFERRED | UNSUPPORTED
    grounded_claim: Optional[Dict[str, Any]]

    # Explainability
    explanation: str
    score_breakdown: Dict[str, float]

    def to_dict(self) -> Dict[str, Any]:
        return {
            "req_id": self.req_id,
            "skill": self.skill,
            "category": self.category,
            "importance": self.importance,
            "requirement_type": self.requirement_type,
            "lexical_score": self.lexical_score,
            "semantic_score": self.semantic_score,
            "evidence_strength": self.evidence_strength,
            "prerequisite_score": self.prerequisite_score,
            "final_score": self.final_score,
            "coverage_state": self.coverage_state,
            "evidence_type": self.evidence_type,
            "grounded_claim": self.grounded_claim,
            "explanation": self.explanation,
            "score_breakdown": self.score_breakdown,
        }


# ── Lazy embedding loader ─────────────────────────────────────────────────────

_embedding_model = None


def _get_embedding_model():
    global _embedding_model
    if _embedding_model is not None:
        return _embedding_model
    try:
        from sentence_transformers import SentenceTransformer
        _embedding_model = SentenceTransformer(config.EMBEDDING_MODEL_NAME)
        return _embedding_model
    except Exception as e:
        print(f"[SemanticMatcher] Embedding model unavailable ({e}). "
              "Semantic score will fall back to TF-IDF.")
        return None


# ── BM25-style TF-IDF (approximate) ──────────────────────────────────────────

class _BM25Approx:
    """Lightweight BM25-like scorer built on top of TF-IDF."""

    def __init__(self, k1: float = 1.5, b: float = 0.75):
        self.k1 = k1
        self.b = b
        self._vec = TfidfVectorizer(
            ngram_range=(1, 2),
            stop_words="english",
            sublinear_tf=True,
        )

    def score(self, query: str, document: str) -> float:
        if not query.strip() or not document.strip():
            return 0.0
        try:
            mat = self._vec.fit_transform([query, document])
            sim = float(cosine_similarity(mat[0:1], mat[1:2])[0][0])
            return float(np.nan_to_num(sim))
        except Exception:
            return 0.0


# ── Semantic matcher ──────────────────────────────────────────────────────────

class SemanticMatcher:
    """
    Three-level evidence-aware requirement matcher.

    Formula (configurable weights in app/config.py):
        final_score = α·semantic + β·lexical + γ·evidence_strength + δ·prereq_bonus

    Weights must sum to 1.0.
    """

    def __init__(
        self,
        ontology: SkillOntology,
        evidence_engine: EvidenceEngine,
    ):
        self.ontology = ontology
        self.evidence_engine = evidence_engine
        self._bm25 = _BM25Approx()

    # ── Public API ─────────────────────────────────────────────────────────────

    def evaluate_requirement(
        self,
        candidate_claims: List[Dict[str, Any]],
        candidate_skills: List[str],
        requirement: Dict[str, Any],
        mode: str = "HYBRID",   # LEXICAL | SEMANTIC | HYBRID
    ) -> RequirementMatchResult:
        """Score a single job requirement against candidate evidence."""

        target_skill = requirement["skill"]
        req_text = requirement.get("raw_sentence", target_skill)
        importance = requirement.get("importance", "MEDIUM")
        req_type = requirement.get("requirement_type", "REQUIRED")

        # Build candidate text pool
        candidate_text = " ".join(
            c.get("sentence_text", "") for c in candidate_claims
        )

        # ── Level 1: Lexical ──────────────────────────────────────────────────
        lexical = self._bm25.score(req_text, candidate_text)

        # ── Level 2: Semantic ─────────────────────────────────────────────────
        semantic = self._semantic_score(req_text, candidate_text)

        # ── Level 3: Evidence strength ────────────────────────────────────────
        ev_result = self.evidence_engine.evaluate_evidence(candidate_claims, target_skill)
        evidence_strength = ev_result.strength_score
        ev_type = ev_result.evidence_type
        grounded = ev_result.grounded_claim

        # Prerequisite alignment bonus
        prereq = self.ontology.calculate_prerequisite_score(candidate_skills, target_skill)

        # ── Composite score ────────────────────────────────────────────────────
        final = self._composite(mode, lexical, semantic, evidence_strength, prereq)
        final = float(np.clip(final, 0.0, 1.0))

        state = _coverage_state(final, ev_type)

        # ── Explanation ────────────────────────────────────────────────────────
        explanation = self._explain(
            target_skill, ev_type, state, grounded, prereq, importance
        )

        return RequirementMatchResult(
            req_id=requirement.get("req_id", ""),
            skill=target_skill,
            category=requirement.get("category", "GENERAL"),
            importance=importance,
            requirement_type=req_type,
            lexical_score=round(lexical, 4),
            semantic_score=round(semantic, 4),
            evidence_strength=round(evidence_strength, 4),
            prerequisite_score=round(prereq, 4),
            final_score=round(final, 4),
            coverage_state=state,
            evidence_type=ev_type,
            grounded_claim=grounded,
            explanation=explanation,
            score_breakdown={
                "α_semantic": round(config.WEIGHT_SEMANTIC * semantic, 4),
                "β_lexical":  round(config.WEIGHT_LEXICAL * lexical, 4),
                "γ_evidence": round(config.WEIGHT_EVIDENCE * evidence_strength, 4),
                "δ_prereq":   round(config.WEIGHT_ONTOLOGY * prereq, 4),
                "mode": mode,
            },
        )

    def evaluate_all(
        self,
        candidate_claims: List[Dict[str, Any]],
        candidate_skills: List[str],
        requirements: List[Dict[str, Any]],
        mode: str = "HYBRID",
    ) -> List[RequirementMatchResult]:
        return [
            self.evaluate_requirement(candidate_claims, candidate_skills, req, mode)
            for req in requirements
        ]

    # ── Internal helpers ───────────────────────────────────────────────────────

    def _semantic_score(self, query: str, document: str) -> float:
        model = _get_embedding_model()
        if model is not None:
            try:
                embs = model.encode([query, document])
                sim = float(cosine_similarity([embs[0]], [embs[1]])[0][0])
                return float(np.nan_to_num(sim))
            except Exception:
                pass
        # Fallback to lexical
        return self._bm25.score(query, document)

    def _composite(
        self,
        mode: str,
        lexical: float,
        semantic: float,
        evidence: float,
        prereq: float,
    ) -> float:
        if mode == "LEXICAL":
            return lexical
        if mode == "SEMANTIC":
            return semantic
        # HYBRID (evidence-aware)
        return (
            config.WEIGHT_SEMANTIC  * semantic
            + config.WEIGHT_LEXICAL   * lexical
            + config.WEIGHT_EVIDENCE  * evidence
            + config.WEIGHT_ONTOLOGY  * prereq
        )

    def _explain(
        self,
        skill: str,
        ev_type: str,
        state: str,
        claim: Optional[Dict[str, Any]],
        prereq: float,
        importance: str,
    ) -> str:
        if state == "STRONG":
            src = claim.get("section", "resume") if claim else "resume"
            sent = claim.get("sentence_text", "")[:80] if claim else ""
            return (f"STRONG direct evidence found in {src}: \"{sent}...\"")
        if state == "SUPPORTED":
            return (f"Supported by {ev_type} evidence (prereq alignment: {prereq:.0%}).")
        if state == "PARTIAL":
            if prereq >= 0.5:
                return (f"Prerequisite skills present ({prereq:.0%} alignment) but no "
                        f"direct project claim for {skill}.")
            return (f"Weak lexical/semantic overlap; no direct evidence for {skill}.")
        # UNSUPPORTED
        if importance == "HIGH":
            return (f"No evidence for {skill}. This is a HIGH-importance requirement — "
                    f"a critical gap.")
        return f"No evidence for {skill} in the candidate profile."
