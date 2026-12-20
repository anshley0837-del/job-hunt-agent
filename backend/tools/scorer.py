import json
from tools.llm import call_llm, parse_json


def rank_jobs(profile: dict, jobs: list[dict]) -> list[dict]:
    """Saari jobs ko EK hi request mein score karta hai."""
    if not jobs:
        return []

    compact_jobs = [
        {
            "id": i,
            "title": j["title"],
            "snippet": j["snippet"][:400],
        }
        for i, j in enumerate(jobs)
    ]

    prompt = f"""
Tum ek hiring expert ho. Candidate profile ko neeche di gayi har job se compare karo.

SIRF valid JSON object return karo, is format mein:Write all text values (reason, skills) in English.
{{
  "results": [
    {{
      "id": 0,
      "score": 0-100 ka number,
      "is_real_job": true ya false,
      "matching_skills": ["skill1"],
      "missing_skills": ["skill2"],
      "reason": "1 line mein kyun ye score"
    }}
  ]
}}
Har job ke liye ek result do, same id ke saath.

Candidate profile:
{json.dumps(profile, ensure_ascii=False)}

Jobs:
{json.dumps(compact_jobs, ensure_ascii=False)}
"""
    scored = {}
    try:
        data = parse_json(call_llm(prompt, json_mode=True))
        for r in data.get("results", []):
            scored[r["id"]] = r
    except Exception as e:
        print("Scoring error:", e)

    ranked = []
    for i, job in enumerate(jobs):
        r = scored.get(i, {})
        ranked.append({
            **job,
            "score": r.get("score", 0),
            "is_real_job": r.get("is_real_job", False),
            "matching_skills": r.get("matching_skills", []),
            "missing_skills": r.get("missing_skills", []),
            "reason": r.get("reason", "Score nahi nikal paya"),
        })
    ranked.sort(key=lambda x: x["score"], reverse=True)
    return ranked