import json
import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

model = genai.GenerativeModel(
    model_name="gemini-2.5-flash",
    generation_config={"response_mime_type": "application/json"}
)

async def extract_job_details(raw_page_text: str) -> dict:
    """
    Takes messy scraped page text -> asks AI to pull out just the job info.
    """
    prompt = f"""
    You are given raw text scraped from a job posting webpage.
    Extract only the job-related information and return a JSON object with these keys:
    - job_title: string
    - company: string
    - required_skills: list of strings
    - preferred_skills: list of strings
    - experience_required: string
    - education_required: string
    - responsibilities: list of strings

    Return ONLY valid JSON.
    Text: {raw_page_text[:4000]}
    """

    response = model.generate_content(prompt)
    raw_output = response.text.strip()

    if raw_output.startswith("```"):
        raw_output = raw_output.split("```")[1]
        if raw_output.startswith("json"):
            raw_output = raw_output[4:]
    
    raw_output = raw_output.rstrip("`").strip()

    return json.loads(raw_output)


async def match_resume_to_job(resume_text: str, job_details: dict) -> dict:
    """
    Compares the user's resume against the job details.
    """
    prompt = f"""
    Act as an expert technical recruiter.
    Compare the resume with the job requirements.
    Return a JSON object with:
    - match_percentage: integer
    - matched_skills: list
    - missing_skills: list
    - matching_experience: boolean
    - summary: string

    RESUME: {resume_text[:3000]}
    JOB: {json.dumps(job_details)}
    """

    response = model.generate_content(prompt)
    raw_output = response.text.strip()

    if raw_output.startswith("```"):
        raw_output = raw_output.split("```")[1]
        if raw_output.startswith("json"):
            raw_output = raw_output[4:]
            
    raw_output = raw_output.rstrip("`").strip()

    return json.loads(raw_output)