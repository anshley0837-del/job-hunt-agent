# 🎯 Job Hunt Agent
 
An AI agent that reads your resume, finds real job openings, scores how well each one matches your skills, and writes a tailored cover letter in one click.
 
**🔗 Live demo:** https://job-hunt-agent-khaki.vercel.app
**📦 Source:** https://github.com/anshley0837-del/job-hunt-agent
 
> ⏳ The backend runs on a free hosting tier, so the **first request after a period of inactivity can take up to a minute**. Later requests are fast.
 
![Job Hunt Agent](docs/screenshot-home.png)
 
---
 
## ✨ Features
 
- **Resume parsing:** upload a PDF and the agent extracts your name, skills, experience and a short summary.
- **Live job search:** pulls real remote job postings from the Remotive API (no scraping).
- **Match scoring:** every job gets a 0-100 score with matching skills, missing skills and a one-line reason.
- **Cover letter writer:** generates a personalised cover letter for any job, editable and downloadable.
- **Smart filtering:** minimum-score slider and stats (jobs found, best score, average).
- **Cost-efficient:** all jobs are scored in a **single LLM request**, and the parsed resume is cached.
 
## 🧠 How it works
 
```
React (Vite + Tailwind)
        │  HTTP (JSON / multipart)
        ▼
FastAPI backend
        │
        ├── tools/resume.py   → read PDF, extract profile (LLM, cached)
        ├── tools/search.py   → fetch jobs from Remotive API
        ├── tools/scorer.py   → score all jobs in one LLM call
        └── tools/letter.py   → write cover letter (LLM)
                 │
                 ▼
         tools/llm.py  → Groq (default) or Gemini, with retries
```
 
## 🛠️ Tech stack
 
| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS, lucide-react |
| Backend | Python, FastAPI, Uvicorn |
| LLM | Groq (`openai/gpt-oss-120b`), optional Google Gemini |
| Data | Remotive public jobs API |
| CI/CD | GitHub Actions, Render (auto-deploy), Vercel |
| Hosting | Render (API), Vercel (UI) |
 
## 📁 Project structure
 
```
job-hunt-agent/
├── .github/workflows/ci.yml     # CI: backend tests + frontend build
├── backend/
│   ├── main.py                  # FastAPI app and routes
│   ├── requirements.txt
│   ├── .env.example
│   ├── tests/test_api.py
│   └── tools/
│       ├── llm.py
│       ├── resume.py
│       ├── search.py
│       ├── scorer.py
│       └── letter.py
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── api.js
    │   └── components/
    │       ├── UploadPanel.jsx
    │       ├── JobCard.jsx
    │       └── LetterModal.jsx
    └── package.json
```
 
## 🚀 Run locally
 
### Prerequisites
- Python 3.12+
- Node.js 20+
- A free API key from [Groq](https://console.groq.com)
 
### 1. Backend
 
```bash
cd backend
python -m venv venv
 
# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate
 
pip install -r requirements.txt
cp .env.example .env        # then add your API key
uvicorn main:app --reload --port 8000
```
 
API docs: http://localhost:8000/docs
Health check: http://localhost:8000/api/health
 
### 2. Frontend
 
```bash
cd frontend
npm install
npm run dev
```
 
Open http://localhost:5173
 
## 🔐 Environment variables
 
**Backend (`backend/.env`)**
 
```env
LLM_PROVIDER=groq
GROQ_API_KEY=your_key_here
GROQ_MODEL=openai/gpt-oss-120b
ALLOWED_ORIGINS=http://localhost:5173
```
 
To use Gemini instead, set `LLM_PROVIDER=gemini` and add `GEMINI_API_KEY` and `GEMINI_MODEL`.
 
**Frontend (Vercel / `.env`)**
 
```env
VITE_API_URL=https://your-backend.onrender.com
```
 
> Never commit `.env` files. API keys belong only in your local `.env` and your hosting provider's environment settings.
 
## 🔌 API endpoints
 
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/analyze` | Upload resume (PDF) + keyword, returns profile and ranked jobs |
| POST | `/api/cover-letter` | Send profile + job, returns a cover letter |
 
## ✅ Testing
 
```bash
cd backend
pip install pytest httpx
python -m pytest -q
```
 
CI runs the backend tests and a frontend production build on every push and pull request.
 
## ☁️ Deployment
 
- **Backend (Render):** root directory `backend`, build `pip install -r requirements.txt`, start `uvicorn main:app --host 0.0.0.0 --port $PORT`. Auto-deploy after CI passes.
- **Frontend (Vercel):** root directory `frontend`, framework Vite, env var `VITE_API_URL` pointing to the Render URL.
- Add the Vercel URL to the backend's `ALLOWED_ORIGINS` so CORS allows it.
 
## ⚠️ Limitations
 
- Job search currently covers **remote jobs only** (Remotive).
- Match scores are LLM estimates based on the job snippet, so treat them as guidance.
- Always review and edit a generated cover letter before sending it.
- Free-tier LLM and hosting limits apply.
 
## 🗺️ Roadmap
 
- [ ] Local job search (India) using the Adzuna API
- [ ] Automatic greeting and sign-off in cover letters
- [ ] Save and track applications
- [ ] Mock interview mode for a selected job
- [ ] Rate limiting for the public demo
 
## 👤 Author
 
**Anshley** · [GitHub](https://github.com/anshley0837-del)
 
## 📄 License
 
MIT
 
