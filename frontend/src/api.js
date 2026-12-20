const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function handle(res) {
  if (!res.ok) {
    let msg = "Something went wrong";
    try {
      const data = await res.json();
      msg = data.detail || msg;
    } catch {}
    throw new Error(msg);
  }
  return res.json();
}

export async function analyze(file, keyword, maxJobs) {
  const form = new FormData();
  form.append("resume", file);
  form.append("keyword", keyword);
  form.append("max_jobs", String(maxJobs));
  const res = await fetch(`${API}/api/analyze`, { method: "POST", body: form });
  return handle(res);
}

export async function coverLetter(profile, job) {
  const res = await fetch(`${API}/api/cover-letter`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profile, job }),
  });
  return handle(res);
}