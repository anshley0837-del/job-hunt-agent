import re
import requests


def _clean(html: str) -> str:
    text = re.sub(r"<[^>]+>", " ", html or "")
    return re.sub(r"\s+", " ", text).strip()


def search_jobs(role: str, location: str = "", max_results: int = 8) -> list[dict]:
    results = []
    try:
        resp = requests.get(
            "https://remotive.com/api/remote-jobs",
            params={"search": role, "category": "software-dev", "limit": max_results},
            timeout=15,
        )
        resp.raise_for_status()
        for j in resp.json().get("jobs", [])[:max_results]:
            results.append({
                "title": f"{j.get('title', '')} at {j.get('company_name', '')}",
                "link": j.get("url", ""),
                "snippet": _clean(j.get("description", ""))[:600],
            })
    except Exception as e:
        print("Search error:", e)
    return results