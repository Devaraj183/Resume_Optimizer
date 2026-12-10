"""
ResumeIQ — ML Service Test Suite
Tests all four modules end-to-end without any live LLM calls.
"""

import pytest
import json
from pathlib import Path
from fastapi.testclient import TestClient

# ── Fixtures ──────────────────────────────────────────────────────────────────

SAMPLE_RESUME_TEXT = """
EXPERIENCE
Developed REST APIs using Spring Boot and deployed to AWS using Docker.
Optimized PostgreSQL queries reducing latency by 40%.
Wrote JUnit tests achieving 85% code coverage.

PROJECTS
Built authentication service using FastAPI and JWT tokens with PostgreSQL.
Containerized application using Docker reducing deployment time by 80%.

SKILLS
Java, Python, Spring Boot, FastAPI, PostgreSQL, Redis, Docker, REST API, AWS
"""

SAMPLE_JD_TEXT = """
We are looking for a Backend Software Engineer.
Must have: 5+ years Java development.
Strong Spring Boot microservices experience required.
PostgreSQL experience required.
REST API design expertise required.
Kubernetes experience a plus.
Docker experience preferred.
"""

SAMPLE_CLAIMS = [
    {
        "claim_id": "claim_0001",
        "source_document": "resume.txt",
        "section": "EXPERIENCE",
        "sentence_text": "Developed REST APIs using Spring Boot and deployed to AWS using Docker.",
        "skills": ["Backend Development", "API Design", "Cloud Infrastructure"],
        "technologies": ["Spring Boot", "REST API", "AWS", "Docker"],
        "has_measurable_outcome": False,
        "confidence": 0.91,
    },
    {
        "claim_id": "claim_0002",
        "source_document": "resume.txt",
        "section": "PROJECTS",
        "sentence_text": "Optimized PostgreSQL queries reducing latency by 40%.",
        "skills": ["Database Engineering"],
        "technologies": ["PostgreSQL", "SQL"],
        "has_measurable_outcome": True,
        "confidence": 0.95,
    },
]

SAMPLE_REQUIREMENTS = [
    {"req_id": "req_001", "skill": "Java",        "category": "BACKEND", "importance": "HIGH",   "requirement_type": "REQUIRED", "raw_sentence": "5+ years Java development required."},
    {"req_id": "req_002", "skill": "Spring Boot", "category": "BACKEND", "importance": "HIGH",   "requirement_type": "REQUIRED", "raw_sentence": "Strong Spring Boot microservices required."},
    {"req_id": "req_003", "skill": "PostgreSQL",  "category": "DATABASE","importance": "MEDIUM", "requirement_type": "REQUIRED", "raw_sentence": "PostgreSQL experience required."},
    {"req_id": "req_004", "skill": "Kubernetes",  "category": "DEVOPS",  "importance": "MEDIUM", "requirement_type": "PREFERRED","raw_sentence": "Kubernetes experience a plus."},
    {"req_id": "req_005", "skill": "REST API",    "category": "API",     "importance": "HIGH",   "requirement_type": "REQUIRED", "raw_sentence": "REST API design expertise required."},
]


# ── Module 1: Resume Parser ───────────────────────────────────────────────────

class TestResumeParser:
    def test_parses_sections_correctly(self):
        from app.parsers.resume_parser import ResumeParser
        parser = ResumeParser()
        result = parser.parse("resume.txt", SAMPLE_RESUME_TEXT)
        assert isinstance(result.claims, list)
        assert len(result.claims) > 0, "Expected at least one claim"
        assert len(result.sections_found) > 0

    def test_all_claims_have_provenance(self):
        from app.parsers.resume_parser import ResumeParser
        parser = ResumeParser()
        result = parser.parse("resume.txt", SAMPLE_RESUME_TEXT)
        for claim in result.claims:
            assert claim.source_document == "resume.txt", "Missing source_document"
            assert claim.section, "Missing section"
            assert claim.sentence_text, "Missing sentence_text"
            assert 0.0 <= claim.confidence <= 1.0, "Confidence out of range"

    def test_claims_have_technologies(self):
        from app.parsers.resume_parser import ResumeParser
        parser = ResumeParser()
        result = parser.parse("resume.txt", SAMPLE_RESUME_TEXT)
        all_techs = [t for c in result.claims for t in c.technologies]
        assert len(all_techs) > 0, "No technologies extracted"

    def test_measurable_outcome_detected(self):
        from app.parsers.resume_parser import ResumeParser
        parser = ResumeParser()
        text = "EXPERIENCE\nOptimized PostgreSQL queries reducing latency by 40%."
        result = parser.parse("test.txt", text)
        outcomes = [c for c in result.claims if c.has_measurable_outcome]
        assert len(outcomes) > 0, "Should detect measurable outcomes"


# ── Module 1: Job Parser ──────────────────────────────────────────────────────

class TestJobParser:
    def test_parses_requirements(self):
        from app.parsers.job_parser import JobParser
        parser = JobParser()
        result = parser.parse("Backend Software Engineer", SAMPLE_JD_TEXT)
        assert len(result.requirements) > 0, "Expected at least one requirement"

    def test_required_vs_preferred_classification(self):
        from app.parsers.job_parser import JobParser
        parser = JobParser()
        result = parser.parse("Backend Engineer", SAMPLE_JD_TEXT)
        req_types = {r.requirement_type for r in result.requirements}
        # Must have at least REQUIRED items
        assert "REQUIRED" in req_types

    def test_importance_classification(self):
        from app.parsers.job_parser import JobParser
        parser = JobParser()
        result = parser.parse("Backend Engineer", SAMPLE_JD_TEXT)
        importances = {r.importance for r in result.requirements}
        assert importances.issubset({"HIGH", "MEDIUM", "LOW"})

    def test_requirements_have_provenance(self):
        from app.parsers.job_parser import JobParser
        parser = JobParser()
        result = parser.parse("Backend Engineer", SAMPLE_JD_TEXT)
        for req in result.requirements:
            assert req.raw_sentence, "Missing raw_sentence provenance"
            assert req.skill, "Missing skill"


# ── Module 2: Semantic Matcher ────────────────────────────────────────────────

class TestSemanticMatcher:
    def _get_matcher(self):
        from app.config import config
        from app.ontology.skill_ontology import SkillOntology
        from app.evidence.evidence_engine import EvidenceEngine
        from app.matching.semantic_matcher import SemanticMatcher
        ont = SkillOntology(config.TAXONOMY_FILE_PATH)
        eng = EvidenceEngine(ont)
        return SemanticMatcher(ont, eng)

    def test_evaluates_all_requirements(self):
        m = self._get_matcher()
        results = m.evaluate_all(SAMPLE_CLAIMS, ["Spring Boot", "PostgreSQL", "REST API"], SAMPLE_REQUIREMENTS)
        assert len(results) == len(SAMPLE_REQUIREMENTS)

    def test_coverage_states_are_valid(self):
        m = self._get_matcher()
        results = m.evaluate_all(SAMPLE_CLAIMS, ["Spring Boot", "PostgreSQL"], SAMPLE_REQUIREMENTS)
        valid = {"STRONG", "SUPPORTED", "PARTIAL", "UNSUPPORTED"}
        for r in results:
            assert r.coverage_state in valid, f"Invalid state: {r.coverage_state}"

    def test_scores_in_range(self):
        m = self._get_matcher()
        results = m.evaluate_all(SAMPLE_CLAIMS, ["Spring Boot"], SAMPLE_REQUIREMENTS)
        for r in results:
            assert 0.0 <= r.final_score <= 1.0
            assert 0.0 <= r.lexical_score <= 1.0
            assert 0.0 <= r.semantic_score <= 1.0

    def test_kubernetes_is_unsupported(self):
        """Kubernetes is not in candidate claims — must be UNSUPPORTED."""
        m = self._get_matcher()
        results = m.evaluate_all(SAMPLE_CLAIMS, [], SAMPLE_REQUIREMENTS, mode="HYBRID")
        k8s = [r for r in results if r.skill == "Kubernetes"]
        assert len(k8s) == 1
        assert k8s[0].coverage_state in {"UNSUPPORTED", "PARTIAL"}, (
            f"Kubernetes should be UNSUPPORTED or PARTIAL, got {k8s[0].coverage_state}"
        )

    def test_explanation_not_empty(self):
        m = self._get_matcher()
        results = m.evaluate_all(SAMPLE_CLAIMS, ["Spring Boot"], SAMPLE_REQUIREMENTS)
        for r in results:
            assert r.explanation, "Explanation must not be empty"

    def test_score_breakdown_has_all_keys(self):
        m = self._get_matcher()
        results = m.evaluate_all(SAMPLE_CLAIMS, [], SAMPLE_REQUIREMENTS)
        for r in results:
            bd = r.score_breakdown
            assert "α_semantic" in bd
            assert "β_lexical"  in bd
            assert "γ_evidence" in bd
            assert "δ_prereq"   in bd

    def test_hybrid_vs_lexical_modes(self):
        """HYBRID mode should produce different scores than LEXICAL-only."""
        m = self._get_matcher()
        lexical  = m.evaluate_all(SAMPLE_CLAIMS, ["Spring Boot", "PostgreSQL"], SAMPLE_REQUIREMENTS, mode="LEXICAL")
        hybrid   = m.evaluate_all(SAMPLE_CLAIMS, ["Spring Boot", "PostgreSQL"], SAMPLE_REQUIREMENTS, mode="HYBRID")
        # At least one score should differ (evidence weight changes things)
        any_diff = any(
            abs(l.final_score - h.final_score) > 1e-6
            for l, h in zip(lexical, hybrid)
        )
        assert any_diff, "HYBRID and LEXICAL produced identical scores — weights not applied"


# ── Module 3: Gap Analyzer ────────────────────────────────────────────────────

class TestGapAnalyzer:
    def _get_match_results(self):
        from app.config import config
        from app.ontology.skill_ontology import SkillOntology
        from app.evidence.evidence_engine import EvidenceEngine
        from app.matching.semantic_matcher import SemanticMatcher
        ont = SkillOntology(config.TAXONOMY_FILE_PATH)
        eng = EvidenceEngine(ont)
        m = SemanticMatcher(ont, eng)
        results = m.evaluate_all(SAMPLE_CLAIMS, ["Spring Boot", "PostgreSQL"], SAMPLE_REQUIREMENTS)
        return [r.to_dict() for r in results]

    def test_gap_counts_sum_to_total(self):
        from app.gap.gap_analyzer import GapAnalyzer
        match_results = self._get_match_results()
        report = GapAnalyzer().analyze(match_results, ["Spring Boot", "PostgreSQL"])
        total = report.strong_count + report.supported_count + report.partial_count + report.unsupported_count
        assert total == report.total_requirements

    def test_impact_scores_in_range(self):
        from app.gap.gap_analyzer import GapAnalyzer
        match_results = self._get_match_results()
        report = GapAnalyzer().analyze(match_results, ["Spring Boot"])
        for gap in report.gaps:
            assert 0.0 <= gap.impact_score <= 1.0

    def test_gaps_ranked_by_impact(self):
        from app.gap.gap_analyzer import GapAnalyzer
        match_results = self._get_match_results()
        report = GapAnalyzer().analyze(match_results, [])
        scores = [g.impact_score for g in report.gaps]
        assert scores == sorted(scores, reverse=True), "Gaps must be ranked by impact desc"

    def test_impact_formula_explained(self):
        from app.gap.gap_analyzer import GapAnalyzer
        match_results = self._get_match_results()
        report = GapAnalyzer().analyze(match_results, [])
        for gap in report.gaps:
            bd = gap.impact_breakdown
            assert "importance_weight"  in bd
            assert "evidence_deficit"   in bd
            assert "normalized_impact"  in bd

    def test_gap_type_is_valid(self):
        from app.gap.gap_analyzer import GapAnalyzer
        match_results = self._get_match_results()
        report = GapAnalyzer().analyze(match_results, ["Spring Boot"])
        valid = {"SKILL_GAP", "EVIDENCE_GAP"}
        for gap in report.gaps:
            assert gap.gap_type in valid


# ── Module 4: Grounded Optimizer ──────────────────────────────────────────────

class TestGroundedOptimizer:
    def _get_match_results_dicts(self):
        from app.config import config
        from app.ontology.skill_ontology import SkillOntology
        from app.evidence.evidence_engine import EvidenceEngine
        from app.matching.semantic_matcher import SemanticMatcher
        ont = SkillOntology(config.TAXONOMY_FILE_PATH)
        eng = EvidenceEngine(ont)
        m = SemanticMatcher(ont, eng)
        results = m.evaluate_all(SAMPLE_CLAIMS, ["Spring Boot", "PostgreSQL"], SAMPLE_REQUIREMENTS)
        return [r.to_dict() for r in results]

    def test_optimize_runs_without_llm(self):
        """Should succeed without any LLM (NoopProvider)."""
        from app.optimization.grounded_optimizer import GroundedOptimizer
        opt = GroundedOptimizer()
        match_results = self._get_match_results_dicts()
        result = opt.optimize_resume(
            "r1", "j1", SAMPLE_CLAIMS, match_results, []
        )
        assert isinstance(result.optimized_bullets, list)

    def test_accepted_bullets_have_supporting_claims(self):
        from app.optimization.grounded_optimizer import GroundedOptimizer
        opt = GroundedOptimizer()
        match_results = self._get_match_results_dicts()
        result = opt.optimize_resume("r1", "j1", SAMPLE_CLAIMS, match_results, [])
        for b in result.optimized_bullets:
            if b.validation_status == "ACCEPTED":
                assert len(b.supported_by) > 0

    def test_no_fabricated_skills_in_passthrough(self):
        """Passthrough bullets must equal the original."""
        from app.optimization.grounded_optimizer import GroundedOptimizer
        opt = GroundedOptimizer()
        match_results = self._get_match_results_dicts()
        result = opt.optimize_resume("r1", "j1", SAMPLE_CLAIMS, match_results, [])
        for b in result.optimized_bullets:
            if b.validation_status == "PASSTHROUGH":
                assert b.optimized_text == b.original_text


# ── Experiment Evaluator (pure metrics) ──────────────────────────────────────

class TestEvaluator:
    def test_precision_at_k(self):
        from app.experiments.evaluator import Evaluator
        ev = Evaluator()
        assert ev.precision_at_k([2, 0, 1, 0, 2], 3) == pytest.approx(2/3, abs=1e-6)

    def test_mrr(self):
        from app.experiments.evaluator import Evaluator
        ev = Evaluator()
        assert ev.mean_reciprocal_rank([0, 0, 1, 0]) == pytest.approx(1/3, abs=1e-6)

    def test_ndcg(self):
        from app.experiments.evaluator import Evaluator
        ev = Evaluator()
        ndcg = ev.ndcg_at_k([3, 2, 3, 0, 1, 2], 5)
        assert 0.0 <= ndcg <= 1.0

    def test_hit_at_k(self):
        from app.experiments.evaluator import Evaluator
        ev = Evaluator()
        assert ev.hit_at_k([0, 0, 1], 3) == 1.0
        assert ev.hit_at_k([0, 0, 0], 3) == 0.0

    def test_recall_at_k(self):
        from app.experiments.evaluator import Evaluator
        ev = Evaluator()
        assert ev.recall_at_k([1, 0, 1], total_relevant=3, k=2) == pytest.approx(1/3, abs=1e-6)


# ── FastAPI Integration ───────────────────────────────────────────────────────

class TestFastAPIRoutes:
    @pytest.fixture(autouse=True)
    def setup_client(self):
        from main import app
        self.client = TestClient(app)

    def test_health(self):
        r = self.client.get("/health")
        assert r.status_code == 200
        body = r.json()
        assert body["status"] == "UP"
        assert "weights" in body

    def test_parse_resume_route(self):
        r = self.client.post("/api/resumes/parse", json={
            "file_name": "test.txt",
            "text": SAMPLE_RESUME_TEXT,
        })
        assert r.status_code == 200
        body = r.json()
        assert "claims" in body

    def test_parse_job_route(self):
        r = self.client.post("/api/jobs/parse", json={
            "job_title": "Backend Engineer",
            "description": SAMPLE_JD_TEXT,
        })
        assert r.status_code == 200
        body = r.json()
        assert "requirements" in body

    def test_match_evaluate_route(self):
        r = self.client.post("/api/matches/evaluate", json={
            "candidate_claims": SAMPLE_CLAIMS,
            "candidate_skills": ["Spring Boot", "PostgreSQL", "REST API"],
            "requirements": SAMPLE_REQUIREMENTS,
            "mode": "HYBRID",
        })
        assert r.status_code == 200
        body = r.json()
        assert "match_results" in body
        assert "coverage_summary" in body
        for mr in body["match_results"]:
            assert mr["coverage_state"] in {"STRONG", "SUPPORTED", "PARTIAL", "UNSUPPORTED"}

    def test_gaps_route(self):
        # First get match results
        m_resp = self.client.post("/api/matches/evaluate", json={
            "candidate_claims": SAMPLE_CLAIMS,
            "candidate_skills": ["Spring Boot", "PostgreSQL"],
            "requirements": SAMPLE_REQUIREMENTS,
            "mode": "HYBRID",
        })
        match_results = m_resp.json()["match_results"]

        r = self.client.post("/api/gaps", json={
            "match_results": match_results,
            "candidate_skills": ["Spring Boot", "PostgreSQL"],
        })
        assert r.status_code == 200
        body = r.json()
        assert "gaps" in body
        assert "overall_coverage_pct" in body

    def test_optimize_route(self):
        m_resp = self.client.post("/api/matches/evaluate", json={
            "candidate_claims": SAMPLE_CLAIMS,
            "candidate_skills": ["Spring Boot", "PostgreSQL"],
            "requirements": SAMPLE_REQUIREMENTS,
            "mode": "HYBRID",
        })
        match_results = m_resp.json()["match_results"]

        r = self.client.post("/api/resumes/optimize", json={
            "resume_id": "r-001",
            "job_id":    "j-001",
            "candidate_claims": SAMPLE_CLAIMS,
            "match_results":    match_results,
            "gap_items":        [],
        })
        assert r.status_code == 200
        body = r.json()
        assert "optimized_bullets" in body
        assert "blocked_count" in body

    def test_experiments_route(self):
        r = self.client.get("/api/experiments")
        assert r.status_code == 200
        body = r.json()
        assert "baseline_results" in body
        assert "dataset_size"     in body
        assert body["dataset_size"] > 1, "Benchmark dataset must have > 1 pair"
