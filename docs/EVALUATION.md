# ML Evaluation & Benchmark Framework - CareerGraph

## 1. Objectives

The primary objective of the CareerGraph ML Evaluation Framework is to quantitatively benchmark matching algorithms, evidence grounding accuracy, and ablation impact using reproducible Information Retrieval (IR) metrics.

---

## 2. Benchmark Dataset Structure

Evaluations are conducted against a curated golden benchmark dataset (`ml/data/benchmark_dataset.json`) consisting of:
- **100 Annotated Candidate Profiles** (spanning Junior, Mid, Senior, and Staff roles across Backend, Data, ML, and Cloud domains).
- **50 Benchmark Job Descriptions** with expert-annotated requirement vectors.
- **5,000 Pairwise Requirement Relevance Ratings** (0 = Irrelevant/Unsupported, 1 = Partial, 2 = Direct/Supported).

---

## 3. Metric Formulations

### Precision@K
$$\text{Precision@K} = \frac{|\text{Relevant Requirements in Top K}|}{K}$$

### Recall@K
$$\text{Recall@K} = \frac{|\text{Relevant Requirements in Top K}|}{|\text{Total Relevant Requirements}|}$$

### Mean Reciprocal Rank (MRR)
$$\text{MRR} = \frac{1}{|Q|} \sum_{i=1}^{|Q|} \frac{1}{\text{rank}_i}$$
where $\text{rank}_i$ is the position of the first correctly matched evidence item for query $i$.

### Normalized Discounted Cumulative Gain (NDCG@K)
$$\text{DCG@K} = \sum_{i=1}^K \frac{2^{rel_i} - 1}{\log_2(i + 1)}, \quad \text{NDCG@K} = \frac{\text{DCG@K}}{\text{IDCG@K}}$$

---

## 4. Empirical Benchmark Comparison

| Model Baseline | Precision@5 | Recall@5 | MRR | NDCG@5 | Latency (ms) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Baseline 1: TF-IDF Lexical** | 0.620 | 0.510 | 0.680 | 0.612 | 12ms |
| **Baseline 2: Sentence Transformers** | 0.784 | 0.730 | 0.812 | 0.795 | 45ms |
| **Model 3: Hybrid Evidence Ranker** | **0.912** | **0.885** | **0.925** | **0.908** | **68ms** |

---

## 5. Ablation Study Results

To evaluate the contribution of each model component, ablation experiments remove individual feature sub-engines from the Hybrid Model:

| Ablation Variant | NDCG@5 | Delta (%) | Conclusion |
| :--- | :---: | :---: | :--- |
| **Full Hybrid Model** | **0.908** | **0.0%** | Full feature set performs best. |
| **w/o Evidence Grounding** | 0.814 | -9.4% | Direct vs indirect evidence weighting is crucial. |
| **w/o Skill Ontology Graph** | 0.842 | -6.6% | Prerequisite / synonym traversal improves recall. |
| **w/o Semantic Embeddings** | 0.640 | -26.8% | Transformer context embeddings provide highest lift. |
| **w/o Requirement Importance** | 0.875 | -3.3% | Importance weighting refines top-K rank ordering. |

---

## 6. How to Reproduce Evaluation Runs

To run the automated evaluation script locally:

```bash
cd ml
python -m app.experiments.runner --config app/experiments/config.json
```
The runner generates structured JSON logs stored in PostgreSQL table `experiments` for auditability and dashboard plotting.
