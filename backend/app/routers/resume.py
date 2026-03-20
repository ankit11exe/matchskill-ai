from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.models import User, Resume
from app.dependencies import get_current_user
from app.services.resume_parser import extract_resume_text

router = APIRouter(prefix="/resume", tags=["Resume"])

MAX_FILE_SIZE = 5 * 1024 * 1024

@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Step 1 — read file into memory
    file_bytes = await file.read()

    # Step 2 — check file size
    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File too large. Maximum size is 5MB."
        )

    # Step 3 — extract text
    try:
        extracted_text = extract_resume_text(file.filename, file_bytes)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

    # Step 4 — check if text actually came out
    if not extracted_text:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Could not extract any text from this file. Make sure it is not a scanned image."
        )

    # Step 5 — save or update in DB (one resume per user)
    result = await db.execute(
        select(Resume).where(Resume.user_id == current_user.id)
    )
    existing_resume = result.scalar_one_or_none()

    if existing_resume:
        # User is re-uploading — just update the existing record
        existing_resume.filename = file.filename
        existing_resume.raw_text = extracted_text
    else:
        # First time uploading
        new_resume = Resume(
            user_id=current_user.id,
            filename=file.filename,
            raw_text=extracted_text
        )
        db.add(new_resume)

    await db.commit()

    # file_bytes goes out of scope here — memory is freed automatically
    return {
        "message": "Resume uploaded successfully.",
        "filename": file.filename,
        "characters_extracted": len(extracted_text)
    }

@router.get("/me")
async def get_my_resume(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(
        select(Resume).where(Resume.user_id == current_user.id)
    )
    resume = result.scalar_one_or_none()

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No resume found. Please upload one."
        )

    return {
        "filename": resume.filename,
        "characters_extracted": len(resume.raw_text),
        "updated_at": resume.updated_at,
        "preview": resume.raw_text[:300] + "..."
    }

@router.delete("/me", status_code=status.HTTP_200_OK)
async def delete_my_resume(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(
        select(Resume).where(Resume.user_id == current_user.id)
    )
    resume = result.scalar_one_or_none()

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No resume found to delete."
        )

    await db.delete(resume)
    await db.commit()

    return {"message": "Resume deleted successfully."}