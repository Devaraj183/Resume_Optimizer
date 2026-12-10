import json
import os
from typing import Dict, List, Set, Any, Optional

class SkillOntology:
    """
    Skill Ontology Graph Manager.
    Models directed skill dependencies, synonyms, prerequisites, and taxonomy hierarchies.
    Prevents invalid inferences (e.g. Java backend development != Spring Boot).
    """

    def __init__(self, taxonomy_file_path: Optional[str] = None):
        self.skills: Dict[str, Dict[str, Any]] = {}
        self.synonym_map: Dict[str, str] = {}
        self.parent_map: Dict[str, List[str]] = {}
        self.prereq_map: Dict[str, List[str]] = {}

        if taxonomy_file_path and os.path.exists(taxonomy_file_path):
            self.load_taxonomy(taxonomy_file_path)

    def load_taxonomy(self, file_path: str):
        with open(file_path, "r", encoding="utf-8") as f:
            data = json.load(f)

        for item in data.get("skills", []):
            name = item["name"]
            self.skills[name] = item

            # Map synonyms
            self.synonym_map[name.lower()] = name
            for syn in item.get("synonyms", []):
                self.synonym_map[syn.lower()] = name

            # Map children / parent relations
            for child in item.get("children", []):
                if child not in self.parent_map:
                    self.parent_map[child] = []
                self.parent_map[child].append(name)

            # Map prerequisites
            self.prereq_map[name] = item.get("prerequisites", [])

    def canonicalize_skill(self, raw_skill_name: str) -> str:
        """Returns canonical skill name if recognized, or raw string."""
        clean = raw_skill_name.strip().lower()
        return self.synonym_map.get(clean, raw_skill_name.strip())

    def get_parents(self, skill_name: str) -> List[str]:
        canonical = self.canonicalize_skill(skill_name)
        return self.parent_map.get(canonical, [])

    def get_prerequisites(self, skill_name: str) -> List[str]:
        canonical = self.canonicalize_skill(skill_name)
        return self.prereq_map.get(canonical, [])

    def get_children(self, skill_name: str) -> List[str]:
        canonical = self.canonicalize_skill(skill_name)
        item = self.skills.get(canonical)
        if item:
            return item.get("children", [])
        return []

    def are_related(self, skill_a: str, skill_b: str) -> bool:
        canon_a = self.canonicalize_skill(skill_a)
        canon_b = self.canonicalize_skill(skill_b)

        if canon_a == canon_b:
            return True

        # Check direct parent/child or prerequisite
        if canon_a in self.get_parents(canon_b) or canon_b in self.get_parents(canon_a):
            return True
        if canon_a in self.get_prerequisites(canon_b) or canon_b in self.get_prerequisites(canon_a):
            return True

        return False

    def calculate_prerequisite_score(self, candidate_skills: List[str], target_skill: str) -> float:
        """
        Calculates how strongly candidate's existing skills satisfy prerequisites for target_skill.
        """
        prereqs = self.get_prerequisites(target_skill)
        if not prereqs:
            return 1.0

        canon_cand = set([self.canonicalize_skill(s) for s in candidate_skills])
        satisfied = sum(1 for p in prereqs if self.canonicalize_skill(p) in canon_cand)

        return float(satisfied) / float(len(prereqs))
