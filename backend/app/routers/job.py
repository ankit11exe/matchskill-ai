from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
import json

from app.database import get_db
from app.models import User, Resume, JobAnalysis
from app.dependencies import get_current_user
from app.services.job_scraper import scrape_job_page
from app.services.ai_matcher import extract_job_details, match_resume_to_job

router = APIRouter(prefix="/job", tags=["Job Match"])

class JobUrlRequest(BaseModel):
    url: str

@router.post("/analyze")
async def analyze_job(
    request: JobUrlRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    #Checking if user has a resume saved
    result = await db.execute(
        select(Resume).where(Resume.user_id == current_user.id)
    )
    resume = result.scalar_one_or_none()

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No resume found. Please upload your resume first."
        )
    
    #Job page Scraping
    try:
        raw_page_text = await scrape_job_page(request.url)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Could not load job page. Try pasting the job description manually. Error: {str(e)}"
        )
    
    #Extraction of job deatail using AI
    try:
        job_details = await extract_job_details(raw_page_text)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Could not extract job details from page. Error: {str(e)}"
        )
    
    #Comparision between Job and Resume
    try:
        match_result = await match_resume_to_job(resume.raw_text, job_details)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI matching failed. Error: {str(e)}"
        )
    
    #Saving result to DB history
    analysis = JobAnalysis(
        user_id=current_user.id,
        job_url=request.url,
        match_score=match_result.get("match_percentage"),
        missing_skills=json.dumps(match_result.get("missing_skills", []))
    )
    db.add(analysis)
    await db.commit()

    return {
        "job_title": job_details.get("job_title"),
        "company": job_details.get("company"),
        "match_percentage": match_result.get("match_percentage"),
        "matched_skills": match_result.get("matched_skills"),
        "missing_skills": match_result.get("missing_skills"),
        "matching_experience": match_result.get("matching_experience"),
        "summary": match_result.get("summary")
    }

@router.get("/history")
async def get_job_history(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    #All past job search history of the user
    result = await db.execute(
        select(JobAnalysis)
        .where(JobAnalysis.user_id == current_user.id)
        .order_by(JobAnalysis.created_at.desc())
    )
    analyses = result.scalars().all()

    return [
        {
            "id": a.id,
            "job_url": a.job_url,
            "match_score": a.match_score,
            "missing_skills": json.loads(a.missing_skills) if a.missing_skills else [],
            "analyzed_at": a.created_at
        }
        for a in analyses
    ]

@router.delete("/history/{analysis_id}")
async def delete_job_analysis(
    analysis_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(
        select(JobAnalysis).where(
            JobAnalysis.id == analysis_id,
            JobAnalysis.user_id == current_user.id
        )
    )
    analysis = result.scalar_one_or_none()

    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="History record not found."
        )

    await db.delete(analysis)
    await db.commit()
    return {"message": "Deleted successfully."}