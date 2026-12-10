"""
ResumeIQ — ML Service Configuration
All weights are configurable. No magic numbers buried in code.
"""

import os
from pathlib import Path

DATA_DIR = Path(__file__).parent.parent / "data"


class Config:
    # ── Embedding model (env-var overrideable) ────────────────────────────────
    EMBEDDING_MODEL_NAME: str = os.getenv("EMBEDDING_MODEL", "all-MiniLM-L6-v2")

    # ── Hybrid score weights (must sum to 1.0) ────────────────────────────────
    WEIGHT_SEMANTIC:  float = float(os.getenv("WEIGHT_SEMANTIC",  "0.40"))
    WEIGHT_LEXICAL:   float = float(os.getenv("WEIGHT_LEXICAL",   "0.20"))
    WEIGHT_EVIDENCE:  float = float(os.getenv("WEIGHT_EVIDENCE",  "0.30"))
    WEIGHT_ONTOLOGY:  float = float(os.getenv("WEIGHT_ONTOLOGY",  "0.10"))

    # ── LLM provider (env-var driven) ─────────────────────────────────────────
    LLM_PROVIDER:     str = os.getenv("LLM_PROVIDER", "none")
    LLM_API_KEY:      str = os.getenv("LLM_API_KEY", "")
    LLM_MODEL:        str = os.getenv("LLM_MODEL", "")

    # ── Paths ─────────────────────────────────────────────────────────────────
    TAXONOMY_FILE_PATH:     Path = DATA_DIR / "skill_taxonomy.json"
    BENCHMARK_DATASET_PATH: Path = DATA_DIR / "benchmark_dataset.json"

    def validate_weights(self) -> bool:
        total = self.WEIGHT_SEMANTIC + self.WEIGHT_LEXICAL + self.WEIGHT_EVIDENCE + self.WEIGHT_ONTOLOGY
        return abs(total - 1.0) < 1e-6


config = Config()
