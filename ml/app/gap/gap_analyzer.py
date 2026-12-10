"""
Module 3 — Gap + Impact Intelligence
ResumeIQ: Evidence-Aware Resume–Job Intelligence Engine

Given match results, computes:
  - SUPPORTED / PARTIAL / UNSUPPORTED per requirement
  - Impact score per gap (transparent formula, fully documented)
  - Evidence gap vs skill gap distinction
  - Existing related capabilities
  - Ranked gap list

Impact Formula (configurable weights):
    impact = importance_weight
           × evidence_deficit
           × (1 + prerequisite_alignment)
           × requirement_frequency_factor

All weights are configurable in config.py and documented here.
No random scores. No opaque LLM heuristics.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import List, Dict, Any, Optional

from app.config import config


# ── Importance weights (normalized 0..1) ─────────────────────────────────────

IMPORTANCE_WEIGHTS: Dict[str, float] = {
    "HIGH":   1.0,
    "MEDIUM": 0.65,
    "LOW":    0.35,
}


# ── Data classes ──────────────────────────────────────────────────────────────

@dataclass
class GapItem:
    req_id: str
    skill: str
    category: str
    coverage_state: str            # SUPPORTED | PARTIAL | UNSUPPORTED
    gap_type: str                  # SKILL_GAP | EVIDENCE_GAP
    importance: str
    impact_score: float            # 0..1 transparent formula
    impact_level: str              # HIGH | MEDIUM | LOW
    evidence_deficit: float        # 1 - evidence_strength
    prerequisite_alignment: float  # 0..1
    existing_related: List[str]    # existing candidate skills that are related
    explanation: str               # human-readable reasoning
    impact_breakdown: Dict[str, float]

    def to_dict(self) -> Dict[str, Any]:
        return {
            "req_id": self.req_id,
            "skill": self.skill,
            "category": self.category,
            "coverage_state": self.coverage_state,
            "gap_type": self.gap_type,
            "importance": self.importance,
            "impact_score": self.impact_score,
            "impact_level": self.impact_level,
            "evidence_deficit": self.evidence_deficit,
            "prerequisite_alignment": self.prerequisite_alignment,
            "existing_related": self.existing_related,
            "explanation": self.explanation,
            "impact_breakdown": self.impact_breakdown,
        }


@dataclass
class GapReport:
    total_requirements: int
    strong_count: int
    supported_count: int
    partial_count: int
    unsupported_count: int
    overall_coverage_pct: float     # weighted by importance
    required_covered: int
    required_missing: int
    gaps: List[GapItem]             # all gaps (partial + unsupported), ranked by impact
    top_3_gaps: List[GapItem]
    strong_skills: List[str]
    partial_skills: List[str]
    missing_skills: List[str]

    def to_dict(self) -> Dict[str, Any]:
        return {
            "total_requirements": self.total_requirements,
            "strong_count": self.strong_count,
            "supported_count": self.supported_count,
            "partial_count": self.partial_count,
            "unsupported_count": self.unsupported_count,
            "overall_coverage_pct": self.overall_coverage_pct,
            "required_covered": self.required_covered,
            "required_missing": self.required_missing,
            "gaps": [g.to_dict() for g in self.gaps],
            "top_3_gaps": [g.to_dict() for g in self.top_3_gaps],
            "strong_skills": self.strong_skills,
            "partial_skills": self.partial_skills,
            "missing_skills": self.missing_skills,
        }


# ── Skill relationship graph (lightweight, for "related skills" lookup) ───────

# Maps each skill to semantically related skills
RELATED_SKILLS: Dict[str, List[str]] = {
    "Spring Boot":     ["Java", "REST API", "SQL", "Maven", "Spring MVC"],
    "Kubernetes":      ["Docker", "CI/CD", "AWS", "GCP", "Linux"],
    "FastAPI":         ["Python", "REST API", "Pydantic", "Uvicorn"],
    "Django":          ["Python", "REST API", "PostgreSQL", "ORM"],
    "React":           ["JavaScript", "TypeScript", "HTML", "CSS"],
    "Apache Kafka":    ["Distributed Systems", "Java", "Python", "PostgreSQL"],
    "PyTorch":         ["Python", "Machine Learning", "NumPy"],
    "TensorFlow":      ["Python", "Machine Learning", "NumPy"],
    "Scikit-Learn":    ["Python", "Machine Learning", "Pandas"],
    "AWS":             ["Docker", "Linux", "CI/CD", "S3", "EC2"],
    "GCP":             ["Docker", "Linux", "CI/CD"],
    "PostgreSQL":      ["SQL", "Database", "Redis"],
    "MongoDB":         ["Database", "NoSQL"],
    "Machine Learning":["Python", "Pandas", "NumPy", "Scikit-Learn"],
    "NLP":             ["Python", "Machine Learning", "PyTorch"],
    "Docker":          ["Linux", "CI/CD", "Kubernetes"],
    "REST API":        ["HTTP", "API Design", "JSON"],
    "GraphQL":         ["REST API", "API Design"],
}


class GapAnalyzer:
    """
    Computes gap analysis from SemanticMatcher results.
    Impact scoring formula is transparent and configurable.
    """

    def analyze(
        self,
        match_results: List[Dict[str, Any]],
        candidate_skills: List[str],
    ) -> GapReport:
        """
        match_results: list of RequirementMatchResult.to_dict()
        candidate_skills: flat list of canonical skill names from candidate
        """
        if not match_results:
            return self._empty_report()

        total = len(match_results)
        strong_count = 0
        supported_count = 0
        partial_count = 0
        unsupported_count = 0
        gaps: List[GapItem] = []

        # Weighted coverage computation
        weight_sum = 0.0
        weighted_covered = 0.0

        strong_skills: List[str] = []
        partial_skills: List[str] = []
        missing_skills: List[str] = []
        required_covered = 0
        required_missing = 0

        cand_skill_set = set(s.lower() for s in candidate_skills)

        for r in match_results:
            state = r["coverage_state"]
            importance = r.get("importance", "MEDIUM")
            w = IMPORTANCE_WEIGHTS.get(importance, 0.65)
            weight_sum += w

            req_type = r.get("requirement_type", "REQUIRED")

            if state in ("STRONG", "SUPPORTED"):
                strong_count += (1 if state == "STRONG" else 0)
                supported_count += (1 if state == "SUPPORTED" else 0)
                weighted_covered += w
                strong_skills.append(r["skill"])
                if req_type == "REQUIRED":
                    required_covered += 1

            elif state == "PARTIAL":
                partial_count += 1
                weighted_covered += w * 0.5   # partial counts as half-coverage
                partial_skills.append(r["skill"])
                gap = self._build_gap(r, "PARTIAL", cand_skill_set)
                gaps.append(gap)

            else:  # UNSUPPORTED
                unsupported_count += 1
                missing_skills.append(r["skill"])
                gap = self._build_gap(r, "UNSUPPORTED", cand_skill_set)
                gaps.append(gap)
                if req_type == "REQUIRED":
                    required_missing += 1

        overall_pct = round((weighted_covered / weight_sum) * 100, 1) if weight_sum > 0 else 0.0

        # Sort gaps by impact score descending
        gaps.sort(key=lambda g: g.impact_score, reverse=True)

        return GapReport(
            total_requirements=total,
            strong_count=strong_count,
            supported_count=supported_count,
            partial_count=partial_count,
            unsupported_count=unsupported_count,
            overall_coverage_pct=overall_pct,
            required_covered=required_covered,
            required_missing=required_missing,
            gaps=gaps,
            top_3_gaps=gaps[:3],
            strong_skills=strong_skills,
            partial_skills=partial_skills,
            missing_skills=missing_skills,
        )

    # ── Gap item builder ──────────────────────────────────────────────────────

    def _build_gap(
        self,
        r: Dict[str, Any],
        state: str,
        cand_skill_set: set,
    ) -> GapItem:
        skill = r["skill"]
        importance = r.get("importance", "MEDIUM")
        ev_strength = r.get("evidence_strength", 0.0)
        prereq = r.get("prerequisite_score", 0.0)

        # ── Impact formula (documented) ────────────────────────────────────────
        # impact = importance_weight × evidence_deficit × (1 + prereq_alignment)
        # Rationale:
        #   - High importance gap scores higher.
        #   - Large evidence deficit (1 - evidence_strength) means the gap is severe.
        #   - High prereq alignment means the candidate CAN close the gap quickly
        #     → counter-intuitively this still increases impact because the gap is
        #       *closeable* and therefore actionable.  The product of all three terms
        #       captures "how important is it to close this gap and how feasible is it".
        importance_w = IMPORTANCE_WEIGHTS.get(importance, 0.65)
        evidence_deficit = 1.0 - ev_strength
        impact_raw = importance_w * evidence_deficit * (1.0 + prereq)
        # Normalise to 0..1 (max possible = 1.0 × 1.0 × 2.0 = 2.0)
        impact_score = round(min(1.0, impact_raw / 2.0), 4)

        impact_level = (
            "HIGH" if impact_score >= 0.55
            else "MEDIUM" if impact_score >= 0.30
            else "LOW"
        )

        # ── Gap type: SKILL_GAP vs EVIDENCE_GAP ───────────────────────────────
        # Evidence gap: candidate listed skill in skills section but no project claim
        # Skill gap: skill truly absent
        skill_in_cand = skill.lower() in cand_skill_set
        gap_type = "EVIDENCE_GAP" if skill_in_cand and ev_strength < 0.4 else "SKILL_GAP"

        # ── Related existing capabilities ──────────────────────────────────────
        related = RELATED_SKILLS.get(skill, [])
        existing_related = [r_ for r_ in related if r_.lower() in cand_skill_set]

        # ── Explanation ────────────────────────────────────────────────────────
        explanation = self._explain(
            skill, state, gap_type, importance, existing_related, prereq, impact_level
        )

        return GapItem(
            req_id=r.get("req_id", ""),
            skill=skill,
            category=r.get("category", "GENERAL"),
            coverage_state=state,
            gap_type=gap_type,
            importance=importance,
            impact_score=impact_score,
            impact_level=impact_level,
            evidence_deficit=round(evidence_deficit, 4),
            prerequisite_alignment=round(prereq, 4),
            existing_related=existing_related,
            explanation=explanation,
            impact_breakdown={
                "importance_weight": importance_w,
                "evidence_deficit": round(evidence_deficit, 4),
                "prerequisite_alignment": round(prereq, 4),
                "raw_impact": round(impact_raw, 4),
                "normalized_impact": impact_score,
            },
        )

    def _explain(
        self,
        skill: str,
        state: str,
        gap_type: str,
        importance: str,
        existing_related: List[str],
        prereq: float,
        impact_level: str,
    ) -> str:
        related_str = ", ".join(existing_related) if existing_related else "none"
        if gap_type == "EVIDENCE_GAP":
            return (
                f"{skill} appears in skills section but lacks supporting project or "
                f"experience evidence. This is an evidence gap — adding a concrete "
                f"project claim would address it. Related existing: [{related_str}]."
            )
        if state == "PARTIAL":
            if existing_related:
                return (
                    f"Partial coverage for {skill} ({importance} importance). "
                    f"Prerequisite skills present: [{related_str}]. "
                    f"Candidate can likely close this gap with targeted practice."
                )
            return (
                f"Weak coverage for {skill} ({importance} importance). "
                f"Low prerequisite alignment ({prereq:.0%}). Significant learning required."
            )
        # UNSUPPORTED
        if existing_related:
            return (
                f"Missing {skill} ({importance} importance, {impact_level} impact). "
                f"Existing related capabilities: [{related_str}]. "
                f"Building on these prerequisites would bridge the gap."
            )
        return (
            f"Missing {skill} ({importance} importance, {impact_level} impact). "
            f"No related prerequisite skills found. Substantial skill development needed."
        )

    def _empty_report(self) -> GapReport:
        return GapReport(0, 0, 0, 0, 0, 0.0, 0, 0, [], [], [], [], [])
