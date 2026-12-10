import numpy as np
import math
from typing import List, Dict, Any

class Evaluator:
    """
    Evaluation Engine for IR Metrics & Model Benchmarking.
    Computes Precision@K, Recall@K, MRR, NDCG@K, and Hit@K.
    """

    @staticmethod
    def precision_at_k(relevances: List[int], k: int) -> float:
        if k <= 0 or not relevances:
            return 0.0
        top_k = relevances[:k]
        relevant_count = sum(1 for rel in top_k if rel > 0)
        return float(relevant_count) / float(k)

    @staticmethod
    def recall_at_k(relevances: List[int], total_relevant: int, k: int) -> float:
        if k <= 0 or total_relevant == 0 or not relevances:
            return 0.0
        top_k = relevances[:k]
        relevant_count = sum(1 for rel in top_k if rel > 0)
        return float(relevant_count) / float(total_relevant)

    @staticmethod
    def mean_reciprocal_rank(relevances: List[int]) -> float:
        for idx, rel in enumerate(relevances):
            if rel > 0:
                return 1.0 / float(idx + 1)
        return 0.0

    @staticmethod
    def ndcg_at_k(relevances: List[int], k: int) -> float:
        if k <= 0 or not relevances:
            return 0.0

        top_k = relevances[:k]
        # Calculate DCG
        dcg = sum((math.pow(2, rel) - 1.0) / math.log2(i + 2) for i, rel in enumerate(top_k))

        # Calculate Ideal DCG (IDCG)
        ideal_relevance = sorted(relevances, reverse=True)[:k]
        idcg = sum((math.pow(2, rel) - 1.0) / math.log2(i + 2) for i, rel in enumerate(ideal_relevance))

        if idcg == 0.0:
            return 0.0
        return float(dcg / idcg)

    @staticmethod
    def hit_at_k(relevances: List[int], k: int) -> float:
        top_k = relevances[:k]
        return 1.0 if any(rel > 0 for rel in top_k) else 0.0
