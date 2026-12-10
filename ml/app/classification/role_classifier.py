import os
import json
import pickle
from typing import Dict, List, Tuple
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
import numpy as np

class RoleClassifier:
    """
    Genuine ML classifier to predict job role from resume text.
    Uses TF-IDF + LogisticRegression baseline.
    """
    def __init__(self, model_path="data/role_classifier.pkl"):
        self.model_path = model_path
        self.pipeline = None
        self.classes = [
            "Software Engineer", 
            "Backend Developer", 
            "Data Engineer", 
            "ML Engineer", 
            "Frontend Developer", 
            "Product Manager",
            "DevOps Engineer"
        ]
        self._load_or_train()

    def _get_training_data(self) -> Tuple[List[str], List[str]]:
        # Synthetic high-quality training data representing distinct roles
        texts = [
            "Experienced with Java, Spring Boot, microservices, REST APIs, PostgreSQL and AWS.",
            "Developed backend services using Python, FastAPI, Docker, and MySQL.",
            "Built scalable backend systems and distributed architectures using Go and Kafka.",
            "Data pipeline expert using Apache Spark, Airflow, Hadoop, and Redshift.",
            "ETL development and data modeling with Snowflake, SQL, and Python.",
            "Trained machine learning models using PyTorch, TensorFlow, and Scikit-learn.",
            "NLP researcher, fine-tuned LLMs, implemented transformers and semantic search.",
            "Frontend expert using React, Vue, TypeScript, Tailwind CSS, and Redux.",
            "Built responsive UI interfaces with HTML, CSS, JavaScript, and Next.js.",
            "Led product strategy, roadmap planning, and agile sprint execution.",
            "Defined user stories, gathered requirements, and managed cross-functional teams.",
            "Managed CI/CD pipelines, Kubernetes clusters, Terraform, and AWS infrastructure.",
            "Cloud automation using Ansible, Jenkins, Docker, and monitoring with Prometheus."
        ]
        labels = [
            "Backend Developer",
            "Backend Developer",
            "Backend Developer",
            "Data Engineer",
            "Data Engineer",
            "ML Engineer",
            "ML Engineer",
            "Frontend Developer",
            "Frontend Developer",
            "Product Manager",
            "Product Manager",
            "DevOps Engineer",
            "DevOps Engineer"
        ]
        
        # Add some "Software Engineer" overlap
        texts.extend([
            "Full stack software engineer with React and Node.js experience.",
            "Software development using C++, Java, and algorithms."
        ])
        labels.extend(["Software Engineer", "Software Engineer"])
        
        return texts, labels

    def _load_or_train(self):
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        if os.path.exists(self.model_path):
            with open(self.model_path, "rb") as f:
                self.pipeline = pickle.load(f)
        else:
            X, y = self._get_training_data()
            self.pipeline = Pipeline([
                ('tfidf', TfidfVectorizer(stop_words='english', ngram_range=(1, 2))),
                ('clf', LogisticRegression(class_weight='balanced', random_state=42))
            ])
            self.pipeline.fit(X, y)
            with open(self.model_path, "wb") as f:
                pickle.dump(self.pipeline, f)

    def predict_roles(self, resume_text: str) -> List[Dict[str, float]]:
        if not self.pipeline:
            return []
            
        probas = self.pipeline.predict_proba([resume_text])[0]
        classes = self.pipeline.classes_
        
        results = [{"role": cls, "confidence": round(float(prob), 4)} 
                   for cls, prob in zip(classes, probas)]
        
        # Sort by confidence descending
        return sorted(results, key=lambda x: x["confidence"], reverse=True)
