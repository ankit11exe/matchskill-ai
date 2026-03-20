# MatchSkill AI

A full-stack AI web app that compares your resume against any job posting and tells you how well you fit — with a match percentage, matched skills, and missing skills.

Paste a job URL from LinkedIn, Naukri, or Indeed. The AI scrapes the page, reads your saved resume, and gives you an instant analysis.

---

## Tech Stack

**Backend** — FastAPI, PostgreSQL, SQLAlchemy, Gemini 1.5 Flash, Playwright, PyMuPDF

**Frontend** — React, Vite, Tailwind CSS, Styled Components, GSAP

---

## Features

- Resume upload — PDF and DOCX supported, text extracted and stored permanently
- Job URL analysis — paste any job link and get an AI-generated match score
- Skill breakdown — see exactly which skills you have and which you are missing
- History — every analysis is saved and viewable with a delete option
- Profile — update resume or change password anytime
- Auth — JWT-based login and registration

---

## Local Setup

### Backend

cd backend
uv venv venv
venv\Scripts\activate       
uv pip install -r requirements.txt
playwright install chromium
uvicorn app.main:app --reload


Create a "backend/.env" file:

DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/matchskill_db
SECRET_KEY=your_secret_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
GEMINI_API_KEY=your_gemini_api_key


### Frontend

cd frontend
npm install
npm run dev
