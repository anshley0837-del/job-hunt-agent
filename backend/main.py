import os
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()

from tools.resume import read_pdf, extract_profile
from tools.search import search_jobs
from tools.scorer import rank_jobs
from tools.letter import write_cover_letter

app = FastAPI(title="Job Hunt Agent API")

origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/analyze")
def analyze(
    resume: UploadFile = File(...),
    keyword: str = Form("python"),
    max_jobs: int = Form(12),
):
    if not resume.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Sirf PDF upload karo")
    try:
        text = read_pdf(resume.file)
    except Exception:
        raise HTTPException(400, "PDF padh nahi paya")
    if not text:
        raise HTTPException(400, "PDF mein text nahi mila (scanned image hai?)")

    try:
        profile = extract_profile(text)
        jobs = search_jobs(keyword, max_results=max(1, min(max_jobs, 20)))
        if not jobs:
            raise HTTPException(404, "Koi job nahi mili, dusra keyword try karo")
        ranked = rank_jobs(profile, jobs)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Agent mein error: {e}")

    return {"profile": profile, "jobs": ranked}


class LetterRequest(BaseModel):
    profile: dict
    job: dict


import os
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()

from tools.resume import read_pdf, extract_profile
from tools.search import search_jobs
from tools.scorer import rank_jobs
from tools.letter import write_cover_letter

app = FastAPI(title="Job Hunt Agent API")

origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/analyze")
def analyze(
    resume: UploadFile = File(...),
    keyword: str = Form("python"),
    max_jobs: int = Form(12),
):
    if not resume.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Please upload a PDF file")
    try:
        text = read_pdf(resume.file)
    except Exception:
        raise HTTPException(400, "Could not read the PDF")
    if not text:
        raise HTTPException(400, "No text found in the PDF (is it a scanned image?)")

    try:
        profile = extract_profile(text)
        jobs = search_jobs(keyword, max_results=max(1, min(max_jobs, 20)))
        if not jobs:
            raise HTTPException(404, "No jobs found, try a different keyword")
        ranked = rank_jobs(profile, jobs)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Agent error: {e}")

    return {"profile": profile, "jobs": ranked}


class LetterRequest(BaseModel):
    profile: dict
    job: dict


@app.post("/api/cover-letter")
def cover_letter(req: LetterRequest):
    try:
        return {"letter": write_cover_letter(req.profile, req.job)}
    except Exception as e:
        raise HTTPException(500, f"Could not generate the letter: {e}")