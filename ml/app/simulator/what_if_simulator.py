from typing import List, Dict, Any
from app.matching.semantic_matcher import SemanticMatcher
from app.gap.gap_analyzer import GapAnalyzer

class WhatIfSimulator:
    """
    What-If Candidate Scenario Simulator.
    Estimates changes in requirement coverage when hypothetical projects or skills are added.
    Explicitly communicates that simulated results are preparation estimates, not guaranteed hiring outcomes.
    """

    def __init__(self, matcher: SemanticMatcher, gap_analyzer: GapAnalyzer):
        self.matcher = matcher
        self.gap_analyzer = gap_analyzer

    def simulate_scenario(
        self,
        existing_claims: List[Dict[str, Any]],
        existing_skills: List[str],
        job_requirements: List[Dict[str, Any]],
        simulated_skills: List[str],
        simulated_projects: List[Dict[str, Any]]
    ) -> Dict[str, Any]:

        # 1. Compute original baseline gap analysis
        orig_evals = [
            self.matcher.evaluate_requirement_match(existing_claims, existing_skills, req)
            for req in job_requirements
        ]
        orig_gap_report = self.gap_analyzer.analyze_gaps(orig_evals)

        # 2. Construct augmented claims and skills
        augmented_claims = list(existing_claims)
        augmented_skills = list(set(existing_skills + simulated_skills))

        # Add simulated project claims
        for proj in simulated_projects:
            proj_title = proj.get("title", "Simulated Project")
            for tech in proj.get("tech_stack", []):
                augmented_claims.append({
                    "claim_id": f"sim_claim_{len(augmented_claims) + 1}",
                    "source_document": "What-If Simulator",
                    "section": "PROJECTS",
                    "sentence_text": f"Developed {proj_title} utilizing {tech} microservices and APIs.",
                    "extracted_skill": tech,
                    "confidence_score": 0.90
                })
                if tech not in augmented_skills:
                    augmented_skills.append(tech)

        for sk in simulated_skills:
            augmented_claims.append({
                "claim_id": f"sim_claim_{len(augmented_claims) + 1}",
                "source_document": "What-If Simulator",
                "section": "SKILLS",
                "sentence_text": f"Demonstrates working competency in {sk}.",
                "extracted_skill": sk,
                "confidence_score": 0.85
            })

        # 3. Compute simulated gap analysis
        sim_evals = [
            self.matcher.evaluate_requirement_match(augmented_claims, augmented_skills, req)
            for req in job_requirements
        ]
        sim_gap_report = self.gap_analyzer.analyze_gaps(sim_evals)

        orig_score = orig_gap_report["overall_coverage_pct"]
        sim_score = sim_gap_report["overall_coverage_pct"]
        delta = round(sim_score - orig_score, 1)

        # Identify newly supported requirements
        orig_supported = set([r["skill"] for r in orig_gap_report["breakdown"]["SUPPORTED"]])
        sim_supported = set([r["skill"] for r in sim_gap_report["breakdown"]["SUPPORTED"]])
        newly_supported = list(sim_supported - orig_supported)

        return {
            "disclaimer": "Simulated coverage estimates expected portfolio impact; this is not a guarantee of hiring outcomes.",
            "original_coverage_pct": orig_score,
            "simulated_coverage_pct": sim_score,
            "coverage_pct_delta": delta,
            "newly_supported_requirements": newly_supported,
            "remaining_unsupported_count": sim_gap_report["unsupported_count"],
            "simulated_gap_report": sim_gap_report
        }
