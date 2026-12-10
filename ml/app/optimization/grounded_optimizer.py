"""
Module 4 — Grounded Resume Optimizer
ResumeIQ: Evidence-Aware Resume–Job Intelligence Engine

Rewrites resume bullets using ONLY verified candidate evidence.
Every generated claim must be traceable to at least one ResumeClaim.

Pipeline:
  1. Build evidence-grounded context from candidate claims
  2. Call LLM with strict system prompt (no invention allowed)
  3. Extract claims from LLM output
  4. Validate every claim against evidence
  5. Accept → return / Reject → flag unsupported
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import List, Dict, Any, Optional

from app.llm.llm_provider import get_llm_provider


# ── Data classes ──────────────────────────────────────────────────────────────

@dataclass
class OptimizedBullet:
    original_text: str
    optimized_text: str
    target_requirement: str          # which job requirement this addresses
    supported_by: List[str]          # claim_ids that back this bullet
    support_confidence: float
    validation_status: str           # ACCEPTED | REJECTED_UNSUPPORTED | PASSTHROUGH
    rejection_reason: Optional[str]

    def to_dict(self) -> Dict[str, Any]:
        return {
            "original_text": self.original_text,
            "optimized_text": self.optimized_text,
            "target_requirement": self.target_requirement,
            "supported_by": self.supported_by,
            "support_confidence": self.support_confidence,
            "validation_status": self.validation_status,
            "rejection_reason": self.rejection_reason,
        }


@dataclass
class OptimizationResult:
    resume_id: str
    job_id: str
    optimized_bullets: List[OptimizedBullet]
    blocked_count: int
    accepted_count: int
    passthrough_count: int
    evidence_summary: str

    def to_dict(self) -> Dict[str, Any]:
        return {
            "resume_id": self.resume_id,
            "job_id": self.job_id,
            "optimized_bullets": [b.to_dict() for b in self.optimized_bullets],
            "blocked_count": self.blocked_count,
            "accepted_count": self.accepted_count,
            "passthrough_count": self.passthrough_count,
            "evidence_summary": self.evidence_summary,
        }


# ── Tech extraction for validation ────────────────────────────────────────────

def _extract_tech_claims(text: str) -> List[str]:
    """Extract technology names from a generated text snippet."""
    from app.parsers.job_parser import TECH_CANONICAL
    found = set()
    text_l = text.lower()
    for alias, canonical in TECH_CANONICAL.items():
        if re.search(r'\b' + re.escape(alias) + r'\b', text_l):
            found.add(canonical)
    return list(found)


# ── Grounded Optimizer ────────────────────────────────────────────────────────

SYSTEM_PROMPT = """You are a professional technical resume writer with one strict constraint:
You may ONLY use information explicitly present in the candidate's provided evidence.
You must NEVER invent technologies, companies, metrics, certifications, or achievements
that are not in the evidence.

Your task: rewrite a resume bullet to be stronger, more specific, and more relevant to
the target job requirement — using ONLY the provided evidence.

Output format: One improved bullet point. No explanations. No preamble.
Start directly with an action verb."""


class GroundedOptimizer:
    """
    Generates evidence-grounded resume bullet improvements.
    Every output is validated against candidate claims before acceptance.
    """

    def __init__(self):
        self._llm = get_llm_provider()

    def optimize_resume(
        self,
        resume_id: str,
        job_id: str,
        candidate_claims: List[Dict[str, Any]],
        match_results: List[Dict[str, Any]],
        gap_items: List[Dict[str, Any]],
    ) -> OptimizationResult:
        """
        Main entry point.
        For each PARTIAL or UNSUPPORTED (but prerequisite-strong) requirement,
        attempt to strengthen existing evidence bullets.
        For STRONG/SUPPORTED requirements, polish existing bullets.
        """
        bullets: List[OptimizedBullet] = []

        # Build skill → claim index
        skill_claim_idx = self._build_skill_index(candidate_claims)

        # Candidates for optimization: STRONG/SUPPORTED requirements have bullets
        # PARTIAL requirements need targeted improvement
        targets = [
            r for r in match_results
            if r["coverage_state"] in ("STRONG", "SUPPORTED", "PARTIAL")
        ]

        for req in targets:
            skill = req["skill"]
            state = req["coverage_state"]
            grounded_claim = req.get("grounded_claim")

            if not grounded_claim:
                # No evidence → nothing to optimize; just report gap
                continue

            original = grounded_claim.get("sentence_text", "")
            if not original or len(original) < 10:
                continue

            bullet = self._optimize_single_bullet(
                original_text=original,
                target_requirement=skill,
                target_req_sentence=req.get("raw_sentence", skill),
                candidate_claims=candidate_claims,
                skill_claim_idx=skill_claim_idx,
                coverage_state=state,
                claim_id=grounded_claim.get("claim_id", ""),
            )
            bullets.append(bullet)

        accepted   = sum(1 for b in bullets if b.validation_status == "ACCEPTED")
        rejected   = sum(1 for b in bullets if b.validation_status == "REJECTED_UNSUPPORTED")
        passthrough = sum(1 for b in bullets if b.validation_status == "PASSTHROUGH")

        evidence_summary = self._build_evidence_summary(candidate_claims, skill_claim_idx)

        return OptimizationResult(
            resume_id=resume_id,
            job_id=job_id,
            optimized_bullets=bullets,
            blocked_count=rejected,
            accepted_count=accepted,
            passthrough_count=passthrough,
            evidence_summary=evidence_summary,
        )

    # ── Single-bullet optimization ────────────────────────────────────────────

    def _optimize_single_bullet(
        self,
        original_text: str,
        target_requirement: str,
        target_req_sentence: str,
        candidate_claims: List[Dict[str, Any]],
        skill_claim_idx: Dict[str, List[Dict[str, Any]]],
        coverage_state: str,
        claim_id: str,
    ) -> OptimizedBullet:
        # Gather all evidence for this skill (for context)
        evidence_claims = skill_claim_idx.get(target_requirement, [])
        evidence_text = "\n".join(
            f"- [{c.get('section','?')}] {c.get('sentence_text','')}"
            for c in evidence_claims[:5]
        )
        if not evidence_text:
            evidence_text = f"- {original_text}"

        user_prompt = f"""Target job requirement: "{target_req_sentence}"
Current resume bullet: "{original_text}"

Verified candidate evidence (use ONLY this):
{evidence_text}

Rewrite the resume bullet to better address the target requirement.
Use ONLY the evidence provided. Do not add any technology, project, or metric
that is not present in the evidence above."""

        generated = self._call_llm(user_prompt)

        if not generated:
            # LLM unavailable or no provider → rule-based passthrough
            return OptimizedBullet(
                original_text=original_text,
                optimized_text=original_text,
                target_requirement=target_requirement,
                supported_by=[claim_id],
                support_confidence=0.85,
                validation_status="PASSTHROUGH",
                rejection_reason=None,
            )

        # ── Hallucination validation ──────────────────────────────────────────
        validation = self._validate(
            generated_text=generated,
            candidate_claims=candidate_claims,
            skill_claim_idx=skill_claim_idx,
        )

        if validation["is_valid"]:
            return OptimizedBullet(
                original_text=original_text,
                optimized_text=generated,
                target_requirement=target_requirement,
                supported_by=validation["supporting_claim_ids"],
                support_confidence=validation["confidence"],
                validation_status="ACCEPTED",
                rejection_reason=None,
            )
        else:
            return OptimizedBullet(
                original_text=original_text,
                optimized_text=original_text,   # revert to original
                target_requirement=target_requirement,
                supported_by=[claim_id],
                support_confidence=0.0,
                validation_status="REJECTED_UNSUPPORTED",
                rejection_reason=validation["reason"],
            )

    # ── LLM call ──────────────────────────────────────────────────────────────

    def _call_llm(self, user_prompt: str) -> str:
        try:
            return self._llm.generate(user_prompt, SYSTEM_PROMPT)
        except Exception as e:
            print(f"[GroundedOptimizer] LLM call failed: {e}")
            return ""

    # ── Hallucination validation ───────────────────────────────────────────────

    def _validate(
        self,
        generated_text: str,
        candidate_claims: List[Dict[str, Any]],
        skill_claim_idx: Dict[str, List[Dict[str, Any]]],
    ) -> Dict[str, Any]:
        """
        Validates that every technology/skill mentioned in generated_text
        is supported by at least one candidate claim.
        """
        generated_techs = _extract_tech_claims(generated_text)
        all_claim_techs: Dict[str, str] = {}  # tech → claim_id

        for claim in candidate_claims:
            for tech in claim.get("technologies", []):
                all_claim_techs[tech] = claim.get("claim_id", "")

        unsupported = [t for t in generated_techs if t not in all_claim_techs]

        if unsupported:
            return {
                "is_valid": False,
                "supporting_claim_ids": [],
                "confidence": 0.0,
                "reason": (
                    f"Generated bullet references unsupported "
                    f"technologies: {unsupported}. "
                    f"These are NOT present in candidate evidence."
                ),
            }

        supporting = [all_claim_techs[t] for t in generated_techs if t in all_claim_techs]
        confidence = min(0.99, 0.75 + 0.05 * len(supporting))

        return {
            "is_valid": True,
            "supporting_claim_ids": list(set(supporting)),
            "confidence": round(confidence, 3),
            "reason": None,
        }

    # ── Helpers ───────────────────────────────────────────────────────────────

    def _build_skill_index(
        self, candidate_claims: List[Dict[str, Any]]
    ) -> Dict[str, List[Dict[str, Any]]]:
        idx: Dict[str, List[Dict[str, Any]]] = {}
        for claim in candidate_claims:
            for tech in claim.get("technologies", []):
                idx.setdefault(tech, []).append(claim)
        return idx

    def _build_evidence_summary(
        self,
        candidate_claims: List[Dict[str, Any]],
        skill_idx: Dict[str, List[Dict[str, Any]]],
    ) -> str:
        skills = sorted(skill_idx.keys())
        return (
            f"{len(candidate_claims)} grounded claims across "
            f"{len(skills)} verified skills: {', '.join(skills[:10])}"
            + ("..." if len(skills) > 10 else "")
        )
