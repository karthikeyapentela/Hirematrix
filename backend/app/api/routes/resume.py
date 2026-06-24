"""
Resume routes — upload, list, retrieve, delete, download.
"""

import os
import uuid
from typing import List

import aiofiles
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.models import Analysis, Resume, User
from app.schemas.schemas import ResumeListResponse, ResumeResponse
from app.services.ai_service import parse_resume_with_ai
from app.services.resume_parser import parse_resume_file

router = APIRouter()

# Allowed MIME types and extensions
ALLOWED_MIME_TYPES = {
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword",
}
ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc"}
MAX_FILE_SIZE_BYTES = settings.MAX_FILE_SIZE_MB * 1024 * 1024


def _get_file_extension(filename: str) -> str:
    """Return the lowercased file extension including the leading dot."""
    return os.path.splitext(filename)[1].lower()


def _validate_file(file: UploadFile) -> str:
    """Validate MIME type and extension. Returns the file extension."""
    ext = _get_file_extension(file.filename or "")
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported file type '{ext}'. Only PDF and DOCX are allowed.",
        )
    if file.content_type and file.content_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported content type '{file.content_type}'.",
        )
    return ext


# ---------------------------------------------------------------------------
# POST /upload
# ---------------------------------------------------------------------------
@router.post("/upload", response_model=ResumeResponse, status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Upload a PDF or DOCX resume.

    Saves file → parses text → calls AI parser for structured data → stores in DB.
    """
    ext = _validate_file(file)
    file_type = ext.lstrip(".")

    # Read file content
    content = await file.read()
    file_size = len(content)

    if file_size > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds the maximum allowed size of {settings.MAX_FILE_SIZE_MB} MB.",
        )

    # Build storage path: uploads/<user_id>/<uuid>_<original_filename>
    user_upload_dir = os.path.join(settings.UPLOAD_DIR, str(current_user.id))
    os.makedirs(user_upload_dir, exist_ok=True)

    safe_filename = f"{uuid.uuid4().hex}_{file.filename}"
    file_path = os.path.join(user_upload_dir, safe_filename)

    # Write to disk
    async with aiofiles.open(file_path, "wb") as f:
        await f.write(content)

    # Parse the file
    try:
        parse_result = await parse_resume_file(file_path, file_type)
        raw_text = parse_result.get("text", "")
        basic_sections = parse_result.get("sections", {})
    except Exception as exc:
        # Don't fail the upload if parsing fails — store with empty data
        raw_text = ""
        basic_sections = {}

    # AI structured data extraction (best-effort)
    ai_parsed: dict = {}
    if raw_text:
        try:
            ai_parsed = await parse_resume_with_ai(raw_text)
        except Exception:
            ai_parsed = {}

    # Merge basic sections into parsed_data
    parsed_data = {
        "ai_extracted": ai_parsed,
        "detected_sections": basic_sections,
    }

    # Save to database
    resume = Resume(
        user_id=str(current_user.id),
        original_filename=file.filename or safe_filename,
        file_path=file_path,
        file_type=file_type,
        parsed_text=raw_text,
        parsed_data=parsed_data,
        file_size=file_size,
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)

    return resume


# ---------------------------------------------------------------------------
# GET /
# ---------------------------------------------------------------------------
@router.get("/", response_model=ResumeListResponse)
async def list_resumes(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all resumes uploaded by the current user, newest first."""
    resumes = (
        db.query(Resume)
        .filter(Resume.user_id == str(current_user.id))
        .order_by(Resume.created_at.desc())
        .all()
    )
    return ResumeListResponse(
        resumes=[ResumeResponse.model_validate(r) for r in resumes],
        total=len(resumes),
    )


# ---------------------------------------------------------------------------
# GET /{resume_id}
# ---------------------------------------------------------------------------
@router.get("/{resume_id}", response_model=ResumeResponse)
async def get_resume(
    resume_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Retrieve a specific resume by ID (must belong to current user)."""
    resume = (
        db.query(Resume)
        .filter(Resume.id == resume_id, Resume.user_id == str(current_user.id))
        .first()
    )
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found.",
        )
    return resume


# ---------------------------------------------------------------------------
# DELETE /{resume_id}
# ---------------------------------------------------------------------------
@router.delete("/{resume_id}", response_model=dict)
async def delete_resume(
    resume_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a resume, its file on disk, and all associated analyses."""
    resume = (
        db.query(Resume)
        .filter(Resume.id == resume_id, Resume.user_id == str(current_user.id))
        .first()
    )
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found.",
        )

    # Remove file from disk
    try:
        if os.path.exists(resume.file_path):
            os.remove(resume.file_path)
    except OSError:
        pass  # Best-effort

    # Cascade deletes analyses (via ORM relationship)
    db.delete(resume)
    db.commit()

    return {"message": "Resume deleted successfully.", "id": resume_id}


# ---------------------------------------------------------------------------
# GET /{resume_id}/download
# ---------------------------------------------------------------------------
@router.get("/{resume_id}/download")
async def download_resume(
    resume_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Download the original uploaded resume file."""
    resume = (
        db.query(Resume)
        .filter(Resume.id == resume_id, Resume.user_id == str(current_user.id))
        .first()
    )
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found.",
        )

    if not os.path.exists(resume.file_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File no longer exists on the server.",
        )

    media_type = (
        "application/pdf"
        if resume.file_type == "pdf"
        else "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    )

    return FileResponse(
        path=resume.file_path,
        media_type=media_type,
        filename=resume.original_filename,
    )
