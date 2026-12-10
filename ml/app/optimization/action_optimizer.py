from typing import List, Dict, Any

class ActionOptimizer:
    """
    Constrained Action Recommendation & Optimization Engine.
    Treats preparation as a 0-1 Knapsack Optimization Problem:
    Maximizes expected requirement coverage impact subject to available candidate preparation hours.
    """

    ACTION_TEMPLATES = {
        "SPRING_BOOT": {
            "title": "Build Spring Boot REST API Microservice Project",
            "action_type": "BUILD_PROJECT",
            "estimated_hours": 25,
            "difficulty": "MEDIUM",
            "description": "Construct a production-ready microservice with Spring Boot, PostgreSQL, and Docker containerization."
        },
        "APACHE_KAFKA": {
            "title": "Implement Event-Driven Pipeline using Apache Kafka",
            "action_type": "BUILD_PROJECT",
            "estimated_hours": 20,
            "difficulty": "HIGH",
            "description": "Build an async event streaming service with Kafka producer/consumer groups and schema registry."
        },
        "AWS": {
            "title": "Deploy Containerized Services to AWS ECS & S3",
            "action_type": "PRACTICE_LAB",
            "estimated_hours": 15,
            "difficulty": "MEDIUM",
            "description": "Set up AWS ECS cluster, IAM roles, and automated deployment scripts."
        },
        "DOCKER": {
            "title": "Add Dockerfile & Multi-stage Builds to Existing Projects",
            "action_type": "IMPROVE_EXISTING",
            "estimated_hours": 8,
            "difficulty": "EASY",
            "description": "Containerize candidate repository with multi-stage Dockerfiles and compose stack."
        },
        "GENERAL_REWRITE": {
            "title": "Add Measurable Metrics & Action Verbs to Resume Claims",
            "action_type": "REWRITE_RESUME",
            "estimated_hours": 4,
            "difficulty": "EASY",
            "description": "Quantify outcomes in project claims (e.g. throughput, latency reductions)."
        }
    }

    def optimize_actions(
        self,
        unsupported_reqs: List[Dict[str, Any]],
        partially_supported_reqs: List[Dict[str, Any]],
        available_hours: int = 40
    ) -> Dict[str, Any]:

        candidate_actions = []
        
        # Formulate possible actions from missing/partial skills
        all_gaps = unsupported_reqs + partially_supported_reqs

        for req in all_gaps:
            skill = req["skill"]
            importance = req.get("importance", "MEDIUM")

            # Determine expected coverage impact
            impact_multiplier = 1.5 if importance == "HIGH" else 1.0
            expected_impact = round(0.15 * impact_multiplier, 3)

            # Match template or generate default
            template_key = skill.upper().replace(" ", "_")
            if template_key in self.ACTION_TEMPLATES:
                template = self.ACTION_TEMPLATES[template_key]
                action_item = {
                    "skill": skill,
                    "title": template["title"],
                    "action_type": template["action_type"],
                    "estimated_hours": template["estimated_hours"],
                    "expected_coverage_impact": expected_impact,
                    "difficulty": template["difficulty"],
                    "description": template["description"]
                }
            else:
                action_item = {
                    "skill": skill,
                    "title": f"Build Hands-On Project demonstrating {skill}",
                    "action_type": "BUILD_PROJECT",
                    "estimated_hours": 16,
                    "expected_coverage_impact": expected_impact,
                    "difficulty": "MEDIUM",
                    "description": f"Develop a targeted project incorporating {skill} with clear documentation."
                }
            candidate_actions.append(action_item)

        # Add resume improvement action
        candidate_actions.append({
            "skill": "Resume Provenance",
            "title": self.ACTION_TEMPLATES["GENERAL_REWRITE"]["title"],
            "action_type": self.ACTION_TEMPLATES["GENERAL_REWRITE"]["action_type"],
            "estimated_hours": self.ACTION_TEMPLATES["GENERAL_REWRITE"]["estimated_hours"],
            "expected_coverage_impact": 0.08,
            "difficulty": self.ACTION_TEMPLATES["GENERAL_REWRITE"]["difficulty"],
            "description": self.ACTION_TEMPLATES["GENERAL_REWRITE"]["description"]
        })

        # Solve 0-1 Knapsack problem using PuLP or Greedy Knapsack
        selected_actions, total_time, total_impact = self._solve_knapsack_greedy(
            candidate_actions, available_hours
        )

        return {
            "available_hours": available_hours,
            "used_hours": total_time,
            "total_expected_impact_gain": round(total_impact, 3),
            "selected_actions": selected_actions
        }

    def _solve_knapsack_greedy(
        self,
        actions: List[Dict[str, Any]],
        capacity: int
    ) -> tuple[List[Dict[str, Any]], int, float]:
        """Greedy Knapsack heuristic: sort actions by Efficiency (Impact / Hour)."""
        # Compute efficiency ratio
        for act in actions:
            hrs = max(1, act["estimated_hours"])
            act["efficiency"] = act["expected_coverage_impact"] / hrs

        sorted_actions = sorted(actions, key=lambda x: x["efficiency"], reverse=True)

        selected = []
        current_time = 0
        current_impact = 0.0

        for act in sorted_actions:
            if current_time + act["estimated_hours"] <= capacity:
                selected.append(act)
                current_time += act["estimated_hours"]
                current_impact += act["expected_coverage_impact"]

        return selected, current_time, current_impact
