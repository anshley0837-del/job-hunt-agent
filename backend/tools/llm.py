import os
import json
import time
from dotenv import load_dotenv

load_dotenv()

PROVIDER = os.getenv("LLM_PROVIDER", "groq").lower()

if PROVIDER == "groq":
    from groq import Groq
    _client = Groq(api_key=os.getenv("enter your key"))
    MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
else:
    from google import genai
    _client = genai.Client(api_key=os.getenv("enter your key"))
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
    """Busy server par retry karta hai. Daily quota khatam ho to turant ruk jata hai."""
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
                print(f"Server busy, {wait}s ruk ke dobara try...")
                time.sleep(wait)
            else:
                raise


def parse_json(text: str):
    """LLM ke jawab se JSON nikalta hai (extra text ya ``` ho to bhi)."""
    text = text.replace("```json", "").replace("```", "").strip()
    start = min([i for i in (text.find("{"), text.find("[")) if i != -1], default=0)
    end = max(text.rfind("}"), text.rfind("]")) + 1
    return json.loads(text[start:end])