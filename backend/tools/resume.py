import os
import json
import hashlib
from pypdf import PdfReader
from tools.llm import call_llm, parse_json

CACHE_FILE = "profile.json"


def read_pdf(file) -> str:
    reader = PdfReader(file)
    pages = [page.extract_text() or "" for page in reader.pages]
    return "\n".join(pages).strip()


def extract_profile(resume_text: str) -> dict:
    """Resume same hai to cache se deta hai, LLM call nahi lagti."""
    key = hashlib.md5(resume_text.encode()).hexdigest()

    if os.path.exists(CACHE_FILE):
        try:
            with open(CACHE_FILE, "r", encoding="utf-8") as f:
                cached = json.load(f)
            if cached.get("_key") == key:
                print("Profile cache se liya (0 requests)")
                return cached["profile"]
        except Exception:
            pass

    prompt = f"""
Neeche ek resume ka text hai. Usse ye information nikalo aur
SIRF valid JSON object return karo.

Format:
{{
  "name": "",
  "skills": ["skill1", "skill2"],
  "experience_years": 0,
  "job_titles": ["title1"],
  "education": "",
  "summary": "2 line ka short summary"
}}

Resume:
{resume_text[:6000]}
"""
    profile = parse_json(call_llm(prompt, json_mode=True))

    with open(CACHE_FILE, "w", encoding="utf-8") as f:
        json.dump({"_key": key, "profile": profile}, f, ensure_ascii=False, indent=2)
    return profile