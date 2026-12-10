# Machine Learning & NLP Design - CareerGraph

## 1. Overview

The ML/NLP subsystem of CareerGraph operates under strict responsible AI and empirical evaluation principles:
1. **No Keyword-Only Assumption**: Keyword presence does not prove competency.
2. **Semantic Understanding**: Deep transformer embeddings model semantic similarity without assuming distant technologies are identical.
3. **Zero Hallucination Guarantee**: LLMs are confined to extraction, natural language translation, and formatting; algorithmic validators verify all candidate claims against raw evidence.
4. **Empirical Evaluation**: Every scoring model and ranker is evaluated using quantitative IR metrics (Precision@K, Recall@K, MRR, NDCG@K).

---

## 2. ML Pipeline Architecture

```
[Raw Candidate Document / Job Posting]
               │
               ▼
   [Sentence Chunking & Provenance]
               │
               ▼
[Skill & Technology Entity Extractor]
               │
               ▼
   [Skill Ontology Normalizer] ◄───── [Taxonomy & Synonym Graph]
               │
               ▼
   [Evidence Strength Grounder]
    (DIRECT, INDIRECT, INFERRED, UNSUPPORTED)
               │
               ▼
   [Multi-Baseline Matching Ranker]
   ├── Baseline 1: Lexical TF-IDF
   ├── Baseline 2: Sentence-Transformers Embeddings (all-MPNet-base-v2)
   └── Model 3: Hybrid Evidence-Aware Ranker
               │
               ▼
   [Gap Analysis & Action LP Optimizer]
```

---

## 3. Evidence Strength Formalization

Evidence strength $E(s, c)$ for candidate $c$ and skill requirement $s$ is computed deterministically:

$$E(s, c) = \max_{claim \in Claims(c, s)} \Big( w_{type}(type(claim)) \times S_{context}(claim) \times \text{confidence}(claim) \Big)$$

Where:
- $w_{type}(\text{DIRECT}) = 1.0$
- $w_{type}(\text{INDIRECT}) = 0.75$
- $w_{type}(\text{INFERRED}) = 0.50$
- $w_{type}(\text{UNSUPPORTED}) = 0.0$

$S_{context}(claim)$ measures context support (e.g. project outcomes, measurable metrics present in claim sentence).

---

## 4. Multi-Baseline Matching Engine

### Baseline 1: Lexical TF-IDF Vectorizer
- Tokenizes candidate experience claims and job requirements into n-grams (1-3).
- Computes cosine similarity between document vectors:
  $$Sim_{lexical}(C, J) = \frac{\mathbf{v}_C \cdot \mathbf{v}_J}{\|\mathbf{v}_C\| \|\mathbf{v}_J\|}$$

### Baseline 2: Sentence-Transformers Embedding Similarity
- Encodes candidate sentence claims and job requirement strings into dense 768-dimensional vector space using `sentence-transformers/all-MPNet-base-v2`.
- Measures semantic closeness using normalized cosine distance:
  $$Sim_{semantic}(C, J) = \cos(\mathbf{e}_C, \mathbf{e}_J)$$

### Model 3: Hybrid Evidence-Aware Ranker
The final requirement match score $Score(r, c)$ for job requirement $r$ and candidate $c$ balances semantic closeness, ontology depth, evidence strength, and requirement importance:

$$Score(r, c) = \alpha \cdot Sim_{semantic}(r, c) + \beta \cdot Sim_{lexical}(r, c) + \gamma \cdot E(skill(r), c) + \delta \cdot OntologyBonus(r, c)$$

**Default Hyperparameters:**
- $\alpha = 0.40$ (Semantic weight)
- $\beta = 0.20$ (Lexical weight)
- $\gamma = 0.30$ (Direct evidence weight)
- $\delta = 0.10$ (Ontology prerequisite bonus)

---

## 5. Requirement Coverage Classification

Based on $Score(r, c)$, each requirement is assigned a strict state:

$$\text{State}(r, c) = \begin{cases} 
\text{SUPPORTED} & \text{if } Score(r, c) \ge 0.75 \text{ and } Evidence = \text{DIRECT} \\
\text{PARTIALLY\_SUPPORTED} & \text{if } 0.45 \le Score(r, c) < 0.75 \\
\text{UNSUPPORTED} & \text{if } Score(r, c) < 0.45 \text{ and skill is known} \\
\text{UNKNOWN} & \text{if no context or claim is present}
\end{cases}$$

---

## 6. Action Optimization via Integer Linear Programming (ILP)

Career action planning is modeled as a 0-1 Knapsack Optimization Problem:

$$\text{maximize} \quad \sum_{a \in Actions} Impact(a) \cdot x_a$$

$$\text{subject to} \quad \sum_{a \in Actions} Time(a) \cdot x_a \le AvailableTime$$

$$x_a \in \{0, 1\} \quad \forall a \in Actions$$

Where $Impact(a)$ represents the expected improvement in total job requirement coverage when action $a$ is completed (e.g. building a project, completing a targeted learning module).

---

## 7. Hallucination Control Guardrails

The `HallucinationValidator` layer performs post-generation verification on any LLM or AI recommendation:

1. **Claim Grounding**: Verifies that every assertion in a generated resume improvement or action rationale directly maps back to an extracted claim ID.
2. **Fact Verification**: Rejects any generated text that claims the candidate already has experience in an `UNSUPPORTED` or `MISSING` skill.
3. **Safety Fallback**: Replaces ungrounded claims with explicit learning recommendations (e.g., "Candidate should build a Spring Boot project" instead of "Candidate managed Spring Boot APIs").
