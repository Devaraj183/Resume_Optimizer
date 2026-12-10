import json
import re
from typing import List, Dict, Any
from pydantic import BaseModel
from app.llm.llm_provider import get_llm_provider

class ImprovedBullet(BaseModel):
    original_text: str
    improved_text: str
    reason: str
    issue_type: str

class GeneralImprover:
    def __init__(self):
        self.llm = get_llm_provider()
        self.system_prompt = """
You are an expert resume writer and career coach.
Analyze the following resume claims and identify weak wording, missing measurable impact, or poor structure.
Improve the claims based ONLY on the provided evidence. DO NOT invent skills, metrics, or technologies.
Provide your response as a JSON array of objects with keys: "original_text", "improved_text", "reason", "issue_type".
Example issue_type: "WEAK_VERB", "MISSING_IMPACT", "POOR_STRUCTURE", "REDUNDANT".
Only suggest improvements for claims that genuinely need it. Max 5 improvements.
"""

    def improve_resume(self, claims: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        # Filter for claims that might be weak (e.g. low confidence or lacking metric)
        # Actually, let's just pass the top claims to the LLM.
        text_claims = [c.get("sentence_text", "") for c in claims if len(c.get("sentence_text", "")) > 10]
        if not text_claims:
            return []
            
        prompt = f"Analyze these resume claims and suggest up to 5 improvements:\n{json.dumps(text_claims[:15])}"
        
        try:
            response = self.llm.generate(prompt, self.system_prompt)
            # Find JSON array
            match = re.search(r'\[.*\]', response, re.DOTALL)
            if match:
                improvements = json.loads(match.group(0))
                return improvements
            return []
        except Exception as e:
            print(f"Improvement generation failed: {e}")
            return []
