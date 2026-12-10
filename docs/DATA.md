# Data Pipeline & Taxonomy Guide - CareerGraph

## 1. Skill Taxonomy Structure

CareerGraph uses a multi-domain skill taxonomy stored in JSON format (`ml/data/skill_taxonomy.json`) and seeded into the relational PostgreSQL database (`skills` and `skill_relationships`).

### Domain Categories
- `BACKEND`: Languages (Java, Python, Go), Frameworks (Spring Boot, FastAPI, Django, Express), Protocols (REST, gRPC, GraphQL).
- `DATA_ENGINEERING`: Pipelines (Spark, Flink, Airflow), Storage (PostgreSQL, Cassandra, Snowflake, Redshift), Messaging (Kafka, RabbitMQ).
- `MACHINE_LEARNING`: Frameworks (PyTorch, TensorFlow, Scikit-Learn), Domains (NLP, Computer Vision, Recommender Systems), MLOps (MLflow, Kubeflow).
- `CLOUD_DEVOPS`: Cloud Providers (AWS, GCP, Azure), Containers (Docker, Kubernetes), IaC (Terraform, Ansible).
- `FRONTEND`: Frameworks (React, Vue, Angular), Languages (TypeScript, JavaScript), Styling (TailwindCSS).

---

## 2. Skill Taxonomy Schema Sample

```json
{
  "skills": [
    {
      "name": "Java",
      "category": "BACKEND",
      "synonyms": ["Java 17", "Java 11", "JVM"],
      "children": ["Spring Boot", "Spring MVC", "Hibernate"],
      "prerequisites": ["OOP", "Data Structures"]
    },
    {
      "name": "Spring Boot",
      "category": "BACKEND",
      "synonyms": ["SpringBoot", "Spring Framework"],
      "children": ["Spring Data JPA", "Spring Security"],
      "prerequisites": ["Java", "REST API"]
    },
    {
      "name": "FastAPI",
      "category": "BACKEND",
      "synonyms": ["Fast API"],
      "children": ["Pydantic", "Uvicorn"],
      "prerequisites": ["Python", "REST API"]
    }
  ]
}
```

---

## 3. Data Ingestion & Sanitization

1. **Document Upload**: PDF, DOCX, and TXT files are uploaded via `/api/v1/resumes/upload`.
2. **Virus & MIME Inspection**: Input files are verified for MIME integrity (`application/pdf`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document`, `text/plain`) and checked against maximum file size boundaries (10MB limit).
3. **Text Extraction**: Text is extracted line by line using PyMuPDF / python-docx or Apache Tika fallback.
4. **Sentence & Section Segmentation**: Document text is parsed into logical sections (`WORK EXPERIENCE`, `PROJECTS`, `SKILLS`, `EDUCATION`) using heuristic regex header matchers.
5. **Entity & Claim Normalization**: Extracted technology tokens are mapped to canonical skill taxonomy names via cosine distance over string embeddings and synonym maps.
