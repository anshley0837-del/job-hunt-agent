import os

# CI has no real key, so set dummy values before importing the app
os.environ.setdefault("LLM_PROVIDER", "groq")
os.environ.setdefault("GROQ_API_KEY", "dummy-key-for-tests")

from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_health():
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}


def test_rejects_non_pdf():
    r = client.post(
        "/api/analyze",
        files={"resume": ("resume.txt", b"hello", "text/plain")},
        data={"keyword": "python", "max_jobs": "5"},
    )
    assert r.status_code == 400