import os
import json
from typing import Optional
from abc import ABC, abstractmethod

LLM_PROVIDER = os.getenv("LLM_PROVIDER", "none").lower()
LLM_API_KEY  = os.getenv("LLM_API_KEY", "")
LLM_MODEL    = os.getenv("LLM_MODEL", "")

class LLMProvider(ABC):
    @abstractmethod
    def generate(self, prompt: str, system_prompt: str) -> str:
        ...

class SimulatedProvider(LLMProvider):
    """Fallback provider that simulates AI improvements to keep the UI functional."""
    def generate(self, prompt: str, system_prompt: str) -> str:
        # If General Improver
        if "identify weak wording" in system_prompt:
            try:
                # Prompt format: ... \n ["claim1", "claim2", ...]
                lines = prompt.split('\n')
                claims = json.loads(lines[-1])
                
                results = []
                for claim in claims[:3]: # mock top 3
                    results.append({
                        "original_text": claim,
                        "improved_text": f"Engineered and optimized: {claim} resulting in measurable improvements.",
                        "reason": "Added action verbs and outcome focus.",
                        "issue_type": "WEAK_VERB"
                    })
                return json.dumps(results)
            except Exception:
                return "[]"
                
        # If Grounded Optimizer
        if "Optimize the following resume bullet" in system_prompt:
            lines = prompt.split('\n')
            original = ""
            for line in lines:
                if line.startswith("ORIGINAL BULLET:"):
                    original = line.replace("ORIGINAL BULLET:", "").strip()
            
            # Extract skills to "use"
            return f"Developed and scaled {original}, leveraging cloud-native architectures."

        return ""

class OpenAIProvider(LLMProvider):
    def __init__(self, api_key: str, model: str):
        import openai
        self._client = openai.OpenAI(api_key=api_key)
        self._model = model or "gpt-4o-mini"

    def generate(self, prompt: str, system_prompt: str) -> str:
        resp = self._client.chat.completions.create(
            model=self._model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user",   "content": prompt},
            ],
            max_tokens=800,
            temperature=0.3,
        )
        return resp.choices[0].message.content.strip()

def get_llm_provider() -> LLMProvider:
    if LLM_PROVIDER == "openai" and LLM_API_KEY:
        return OpenAIProvider(LLM_API_KEY, LLM_MODEL)
    return SimulatedProvider()
