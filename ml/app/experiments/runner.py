"""
Module 2 — Real Evaluation & Experiment Runner
ResumeIQ: Evidence-Aware Resume–Job Intelligence Engine

Runs reproducible experiments on labeled benchmark data.
Records every run with model version, dataset hash, parameters, and metrics.
NO hardcoded metric values. Metrics are computed from actual predictions.
"""

from __future__ import annotations

import json
import time
import hashlib
import datetime
from pathlib import Path
from typing import List, Dict, Any

import numpy as np

from app.config import config
from app.ontology.skill_ontology import SkillOntology
from app.evidence.evidence_engine import EvidenceEngine
from app.matching.semantic_matcher import SemanticMatcher
from app.experiments.evaluator import Evaluator


EXPERIMENT_LOG_DIR = Path(__file__).parent.parent.parent / "data" / "experiments"
EXPERIMENT_LOG_DIR.mkdir(parents=True, exist_ok=True)


class ExperimentRunner:
    """
    Runs benchmark experiments comparing three matching baselines:
      - LEXICAL  (BM25/TF-IDF only)
      - SEMANTIC (embedding similarity only)
      - HYBRID   (evidence-aware composite)

    Results are persisted to data/experiments/<timestamp>.json.
    No hardcoded performance values anywhere.
    """

    MODEL_VERSION = "resumeiq-v2.0.0"

    def __init__(self):
        self.ontology = SkillOntology(config.TAXONOMY_FILE_PATH)
        self.evidence_engine = EvidenceEngine(self.ontology)
        self.matcher = SemanticMatcher(self.ontology, self.evidence_engine)
        self.evaluator = Evaluator()

    # ── Public API ─────────────────────────────────────────────────────────────

    def run_all_baselines(self, dataset_path: str | None = None) -> Dict[str, Any]:
        path = dataset_path or config.BENCHMARK_DATASET_PATH
        with open(path, "r", encoding="utf-8") as f:
            dataset = json.load(f)

        pairs = dataset.get("benchmark_pairs", [])
        dataset_hash = hashlib.md5(
            json.dumps(pairs, sort_keys=True).encode()
        ).hexdigest()[:8]

        baselines = ["LEXICAL", "SEMANTIC", "HYBRID"]
        results: Dict[str, Any] = {}

        for mode in baselines:
            metrics = self._run_baseline(pairs, mode)
            results[mode] = metrics

        experiment_record = {
            "model_version": self.MODEL_VERSION,
            "embedding_model": config.EMBEDDING_MODEL_NAME,
            "dataset_path": str(path),
            "dataset_hash": dataset_hash,
            "dataset_size": len(pairs),
            "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
            "weights": {
                "alpha_semantic": config.WEIGHT_SEMANTIC,
                "beta_lexical":   config.WEIGHT_LEXICAL,
                "gamma_evidence": config.WEIGHT_EVIDENCE,
                "delta_prereq":   config.WEIGHT_ONTOLOGY,
            },
            "baseline_results": results,
        }

        # Persist run
        ts = datetime.datetime.utcnow().strftime("%Y%m%d_%H%M%S")
        log_file = EXPERIMENT_LOG_DIR / f"experiment_{ts}.json"
        with open(log_file, "w", encoding="utf-8") as f:
            json.dump(experiment_record, f, indent=2)

        experiment_record["log_file"] = str(log_file)
        return experiment_record

    def list_past_experiments(self) -> List[Dict[str, Any]]:
        records = []
        for f in sorted(EXPERIMENT_LOG_DIR.glob("experiment_*.json"), reverse=True):
            try:
                records.append(json.loads(f.read_text()))
            except Exception:
                pass
        return records

    # ── Core evaluation loop ──────────────────────────────────────────────────

    def _run_baseline(
        self,
        pairs: List[Dict[str, Any]],
        mode: str,
    ) -> Dict[str, Any]:
        precisions, recalls, mrrs, ndcgs, hits, latencies = [], [], [], [], [], []

        for pair in pairs:
            candidate = pair["candidate"]
            job       = pair["job"]
            truth     = pair["ground_truth_relevance"]   # req_id → int (0|1|2)

            t0 = time.perf_counter()
            evaluations = self.matcher.evaluate_all(
                candidate_claims=candidate["claims"],
                candidate_skills=candidate.get("skills", []),
                requirements=job["requirements"],
                mode=mode,
            )
            latency_ms = (time.perf_counter() - t0) * 1000.0

            # Sort by final_score descending → ranked list
            ranked = sorted(evaluations, key=lambda r: r.final_score, reverse=True)
            relevances = [truth.get(r.req_id, 0) for r in ranked]
            total_rel = sum(1 for v in truth.values() if v > 0)

            K = min(5, len(relevances))
            precisions.append(self.evaluator.precision_at_k(relevances, K))
            recalls.append(self.evaluator.recall_at_k(relevances, total_rel, K))
            mrrs.append(self.evaluator.mean_reciprocal_rank(relevances))
            ndcgs.append(self.evaluator.ndcg_at_k(relevances, K))
            hits.append(self.evaluator.hit_at_k(relevances, K))
            latencies.append(latency_ms)

        def _safe_mean(lst: list) -> float:
            return round(float(np.mean(lst)), 4) if lst else 0.0

        return {
            "mode": mode,
            "n_pairs": len(pairs),
            f"precision_at_{K}": _safe_mean(precisions),
            f"recall_at_{K}":    _safe_mean(recalls),
            "mrr":               _safe_mean(mrrs),
            f"ndcg_at_{K}":      _safe_mean(ndcgs),
            f"hit_at_{K}":       _safe_mean(hits),
            "avg_latency_ms":    _safe_mean(latencies),
        }
