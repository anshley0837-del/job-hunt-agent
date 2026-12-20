import os
import json
import time
from dotenv import load_dotenv

load_dotenv()

PROVIDER = os.getenv("LLM_PROVIDER", "groq").lower()

if PROVIDER == "groq":
    from groq import Groq
    _client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
else:
    from google import genai
    _client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
    MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")


def _call_once(prompt: str, json_mode: bool) -> str:
    if PROVIDER == "groq":
        kwargs = {}
        if json_mode:
            kwargs["response_format"] = {"type": "json_object"}
        r = _client.chat.completions.create(
            model=MODEL,
            messages=[{"role": "user", "content": prompt}],
            **kwargs,
        )
        return r.choices[0].message.content
    r = _client.models.generate_content(model=MODEL, contents=prompt)
    return r.text


def call_llm(prompt: str, json_mode: bool = False, retries: int = 4) -> str:
    """Retries on a busy server. Stops immediately if the daily quota is exhausted."""
    for attempt in range(retries):
        try:
            return _call_once(prompt, json_mode)
        except Exception as e:
            msg = str(e)
            if "per day" in msg.lower() or "PerDay" in msg:
                raise
            temporary = any(k in msg for k in ("503", "429", "UNAVAILABLE", "overloaded"))
            if temporary and attempt < retries - 1:
                wait = 3 * (2 ** attempt)
                print(f"Server busy, retrying in {wait}s...")
                time.sleep(wait)
            else:
                raise


def parse_json(text: str):
    """Extracts JSON from an LLM reply (even if it has extra text or ``` fences)."""
    text = text.replace("```json", "").replace("```", "").strip()
    start = min([i for i in (text.find("{"), text.find("[")) if i != -1], default=0)
    end = max(text.rfind("}"), text.rfind("]")) + 1
    return json.loads(text[start:end])