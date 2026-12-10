from typing import List, Dict, Any

class HallucinationValidator:
    """
    Hallucination Guardrail & Claim Validator.
    Protects candidate data integrity by enforcing that generated resume statements
    and recommendation rationales map back strictly to verified candidate evidence.
    """

    def validate_claim_grounding(
        self,
        candidate_claims: List[Dict[str, Any]],
        generated_statement: str,
        claimed_skill: str
    ) -> Dict[str, Any]:

        # Search for direct evidence of claimed skill
        matching_claim = None
        for clm in candidate_claims:
            if clm.get("extracted_skill", "").strip().lower() == claimed_skill.strip().lower():
                matching_claim = clm
                break

        if matching_claim:
            return {
                "is_valid": True,
                "status": "SUPPORTED",
                "reason": f"Claim grounded in verified candidate section provenance.",
                "source_sentence": matching_claim.get("sentence_text"),
                "provenance_confidence": matching_claim.get("confidence_score")
            }

        # Skill not present in claims -> Reject assertion
        return {
            "is_valid": False,
            "status": "REJECTED_UNSUPPORTED",
            "reason": f"UNSUPPORTED CLAIM DETECTED: Candidate profile contains no evidence for '{claimed_skill}'. The system strictly prohibits claiming unverified experience.",
            "corrected_recommendation": f"Recommendation: Candidate should construct a hands-on project using {claimed_skill} before updating resume statements."
        }
