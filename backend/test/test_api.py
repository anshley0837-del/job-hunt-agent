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