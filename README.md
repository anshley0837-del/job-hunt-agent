<div align="center">

# 🎯 Job Hunt Agent

**Upload your resume. An AI agent finds jobs, scores how well you match, and writes your cover letter.**

[![CI](https://github.com/anshley0837-del/job-hunt-agent/actions/workflows/ci.yml/badge.svg)](https://github.com/anshley0837-del/job-hunt-agent/actions/workflows/ci.yml)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Groq](https://img.shields.io/badge/LLM-Groq-F55036)

### [🚀 Live Demo](https://job-hunt-agent-khaki.vercel.app) · [📂 Source Code](https://github.com/anshley0837-del/job-hunt-agent) · [📖 API Docs](https://job-hunt-agent-1-2azi.onrender.com/docs)

<!-- Add a screenshot or GIF of the app at docs/demo.png (blur personal info) -->
<img src="docs/demo.png" alt="Job Hunt Agent screenshot" width="900" />

</div>

> ⏳ **Note:** the backend runs on a free hosting tier. The first request after a period of inactivity can take up to a minute to wake up. After that it is fast.

---

## 📌 Overview

Job hunting means reading dozens of postings and rewriting the same cover letter again and again. **Job Hunt Agent** automates the repetitive part:

1. It **reads your resume** and extracts your skills and experience.
2. It **searches real job postings** for a keyword you choose.
3. It **scores every job** against your profile and tells you which skills match and which are missing.
4. It **writes a tailored cover letter** for any job in one click.

You stay in control: every letter is editable, and the final decision to apply is yours.

## ✨ Features

| | Feature | Details |
|---|---|---|
| 📄 | **Resume parsing** | Upload a PDF. The agent extracts name, skills, experience and a short summary. |
| 🔎 | **Live job search** | Real remote job postings from the Remotive API (no scraping). |
| 📊 | **Match scoring** | Each job gets a 0-100 score with matching skills, missing skills and a one-line reason. |
| ✍️ | **Cover letters** | Personalised per job. Edit, copy or download as text. |
| 🎚️ | **Filters and stats** | Minimum-score slider, plus jobs found, best score and average score. |
| ⚡ | **Efficient LLM usage** | All jobs are scored in a **single** request, and the parsed resume is cached. |
| 🔁 | **Resilient** | Automatic retries on busy or rate-limited LLM responses. |

## 🏗️ Architecture

```mermaid
flowchart LR
    U[User] --> F[React + Vite + Tailwind<br/>Vercel]
    F -- REST / JSON --> B[FastAPI<br/>Render]
    B --> R[resume.py<br/>PDF → profile]
    B --> S[search.py<br/>Remotive API]
    B --> C[scorer.py<br/>rank jobs]
    B --> L[letter.py<br/>cover letter]
    R --> M[llm.py]
    C --> M
    L --> M
    M --> G[(Groq / Gemini)]
```

**Request flow for "Find jobs":**
`Upload PDF` → `extract profile (LLM, cached)` → `fetch jobs` → `score all jobs (1 LLM call)` → `ranked results to the UI`

## 🛠️ Tech stack

| Layer | Technology |
|---|---|
| **Frontend** | React, Vite, Tailwind CSS, lucide-react |
| **Backend** | Python, FastAPI, Uvicorn, pypdf |
| **LLM** | Groq (`openai/gpt-oss-120b`), optional Google Gemini |
| **Data source** | Remotive public jobs API |
| **CI/CD** | GitHub Actions (tests and build), Render and Vercel (auto-deploy on push) |

## 📁 Project structure

```
job-hunt-agent/
├── .github/workflows/ci.yml      # CI: backend tests + frontend build
├── backend/
│   ├── main.py                   # FastAPI app and routes
│   ├── requirements.txt
│   ├── tests/test_api.py
│   └── tools/
│       ├── llm.py                # provider switch, retries, JSON parsing
│       ├── resume.py             # PDF reading and profile extraction
│       ├── search.py             # job search
│       ├── scorer.py             # batch job scoring
│       └── letter.py             # cover letter generation
├── frontend/
│   └── src/
│       ├── App.jsx
│       ├── api.js
│       └── components/
│           ├── UploadPanel.jsx
│           ├── JobCard.jsx
│           └── LetterModal.jsx
└── README.md
```

## 🚀 Getting started

### Prerequisites

- Python 3.12+
- Node.js 20+
- A free API key from [Groq](https://console.groq.com)

### 1. Clone

```bash
git clone https://github.com/anshley0837-del/job-hunt-agent.git
cd job-hunt-agent
```

### 2. Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
```

Create `backend/.env`:

```env
LLM_PROVIDER=groq
GROQ_API_KEY=your_key_here
GROQ_MODEL=openai/gpt-oss-120b
ALLOWED_ORIGINS=http://localhost:5173
```

Run it:

```bash
uvicorn main:app --reload --port 8000
```

Interactive API docs: <http://localhost:8000/docs>

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. The frontend calls `http://localhost:8000` by default.

## 🔐 Environment variables

| Where | Variable | Description |
|---|---|---|
| Backend | `LLM_PROVIDER` | `groq` (default) or `gemini` |
| Backend | `GROQ_API_KEY` | Your Groq API key |
| Backend | `GROQ_MODEL` | Model name, e.g. `openai/gpt-oss-120b` |
| Backend | `GEMINI_API_KEY`, `GEMINI_MODEL` | Only if `LLM_PROVIDER=gemini` |
| Backend | `ALLOWED_ORIGINS` | Comma-separated frontend URLs allowed by CORS |
| Frontend | `VITE_API_URL` | Backend base URL (no trailing slash) |

> 🔒 Never commit `.env` files. Keep API keys only in your local `.env` and in your hosting provider's environment settings.

## 🔌 API reference

| Method | Endpoint | Body | Returns |
|---|---|---|---|
| `GET` | `/api/health` | none | `{"status": "ok"}` |
| `POST` | `/api/analyze` | multipart: `resume` (PDF), `keyword`, `max_jobs` | `{ profile, jobs[] }` ranked by score |
| `POST` | `/api/cover-letter` | JSON: `profile`, `job` | `{ letter }` |

Each job in the response includes `title`, `link`, `snippet`, `score`, `is_real_job`, `matching_skills`, `missing_skills` and `reason`.

## ✅ Testing and CI/CD

```bash
cd backend
pip install pytest httpx
python -m pytest -q
```

- **CI:** on every push and pull request, GitHub Actions installs dependencies, runs the backend tests and builds the frontend.
- **CD:** Vercel (frontend) and Render (backend) redeploy automatically when `main` is updated.

## ☁️ Deployment

| Service | Settings |
|---|---|
| **Render** (backend) | Root `backend` · Build `pip install -r requirements.txt` · Start `uvicorn main:app --host 0.0.0.0 --port $PORT` |
| **Vercel** (frontend) | Root `frontend` · Framework Vite · Env `VITE_API_URL` = your Render URL |

Add the Vercel URL to `ALLOWED_ORIGINS` on Render so the browser can reach the API.

## ⚠️ Limitations

- Job search covers **remote jobs only** (Remotive).
- Scores are LLM estimates based on the posting snippet, so treat them as guidance, not a verdict.
- Always review and edit a generated cover letter before sending it.
- The public demo runs on free tiers, so limits and cold starts apply.

## 🗺️ Roadmap

- [ ] Local job search (India) via the Adzuna API
- [ ] Automatic greeting and sign-off in cover letters
- [ ] Save and track applications
- [ ] Mock interview mode for a selected job
- [ ] Rate limiting for the public demo

## 👤 Author

**Anshley** · [GitHub @anshley0837-del](https://github.com/anshley0837-del)

---

<div align="center">

If you found this useful, consider giving the repo a ⭐

</div>
