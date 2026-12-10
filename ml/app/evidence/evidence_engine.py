"""
Module 2 — Evidence Grounding Engine
ResumeIQ: Evidence-Aware Resume–Job Intelligence Engine

Maps candidate claims to explicit evidence types:
  DIRECT:      Exact skill match in a concrete project/experience claim.
  INDIRECT:    Related skill/technology match (via ontology or co-occurrence).
  INFERRED:    (Deprecated/Avoided) Deduced from context but not explicitly claimed.
  UNSUPPORTED: No evidence found.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import List, Dict, Any, Optional

from app.ontology.skill_ontology import SkillOntology


@dataclass
class EvidenceResult:
    target_skill: str
    evidence_type: str         # DIRECT | INDIRECT | UNSUPPORTED
    strength_score: float      # 0.0 to 1.0
    grounded_claim: Optional[Dict[str, Any]]
    is_supported: bool


class EvidenceEngine:
    """
    Evaluates how strongly a candidate's claims support a target requirement.
    """

    EVIDENCE_WEIGHTS = {
        "DIRECT": 1.0,
        "INDIRECT": 0.75,
        "UNSUPPORTED": 0.0,
    }

    def __init__(self, ontology: SkillOntology):
        self.ontology = ontology

    def evaluate_evidence(
        self,
        candidate_claims: List[Dict[str, Any]],
        target_skill: str,
    ) -> EvidenceResult:
        """
        Evaluate candidate claims against a target skill.
        Now supports the new `ResumeClaim` format which has `skills` and `technologies` arrays.
        """
        target_skill = target_skill.strip()
        best_type = "UNSUPPORTED"
        best_claim = None
        best_confidence = 0.0

        for claim in candidate_claims:
            # We look in both skills and technologies lists
            claim_skills = set(s.lower() for s in claim.get("skills", []))
            claim_techs = set(t.lower() for t in claim.get("technologies", []))
            combined_skills = claim_skills.union(claim_techs)

            if not combined_skills:
                continue

            confidence = claim.get("confidence", 0.8)

            # 1. Direct Match
            if target_skill.lower() in combined_skills:
                score = self.EVIDENCE_WEIGHTS["DIRECT"] * confidence
                if score > self.EVIDENCE_WEIGHTS.get(best_type, 0.0) * best_confidence:
                    best_type = "DIRECT"
                    best_claim = claim
                    best_confidence = confidence

            # 2. Indirect Match (via Ontology)
            else:
                if best_type != "DIRECT":
                    # Check if any claim skill is related to target skill
                    is_related = any(
                        self.ontology.are_related(s, target_skill) for s in claim.get("skills", [])
                    )
                    if is_related:
                        score = self.EVIDENCE_WEIGHTS["INDIRECT"] * confidence
                        if score > self.EVIDENCE_WEIGHTS.get(best_type, 0.0) * best_confidence:
                            best_type = "INDIRECT"
                            best_claim = claim
                            best_confidence = confidence

        strength = self.EVIDENCE_WEIGHTS[best_type] * (best_confidence if best_claim else 0.0)

        return EvidenceResult(
            target_skill=target_skill,
            evidence_type=best_type,
            strength_score=round(strength, 4),
            grounded_claim=best_claim,
            is_supported=best_type in ("DIRECT", "INDIRECT"),
        )
