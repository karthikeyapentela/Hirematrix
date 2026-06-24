"""
Builder routes — AI-powered resume generation from structured form data.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.models import GeneratedResume, User
from app.schemas.schemas import (
    GeneratedResumeListResponse,
    ResumeBuilderRequest,
    ResumeBuilderResponse,
)
from app.services.ai_service import generate_resume_from_data

router = APIRouter()


# ---------------------------------------------------------------------------
# POST /generate
# ---------------------------------------------------------------------------
@router.post("/generate", response_model=ResumeBuilderResponse, status_code=status.HTTP_201_CREATED)
async def generate_resume(
    payload: ResumeBuilderRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Generate a polished resume from structured form data using Claude AI.

    Saves the generated content and returns it with a preview HTML.
    """
    # Build the form_data dict
    form_data = {
        "personal_info": payload.personal_info,
        "summary": payload.summary,
        "experience": payload.experience or [],
        "education": payload.education or [],
        "skills": payload.skills or [],
        "projects": payload.projects or [],
        "certifications": payload.certifications or [],
    }

    ai_result = await generate_resume_from_data(form_data)

    generated = GeneratedResume(
        user_id=str(current_user.id),
        title=payload.title,
        form_data=form_data,
        generated_content={
            "sections": ai_result.get("sections", {}),
            "ats_tips": ai_result.get("ats_tips", []),
        },
    )
    db.add(generated)
    db.commit()
    db.refresh(generated)

    return ResumeBuilderResponse(
        id=str(generated.id),
        title=generated.title,
        generated_content=generated.generated_content,
        preview_html=ai_result.get("preview_html", ""),
        created_at=generated.created_at,
    )


# ---------------------------------------------------------------------------
# GET /
# ---------------------------------------------------------------------------
@router.get("/", response_model=GeneratedResumeListResponse)
async def list_generated_resumes(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all AI-generated resumes for the current user, newest first."""
    resumes = (
        db.query(GeneratedResume)
        .filter(GeneratedResume.user_id == str(current_user.id))
        .order_by(GeneratedResume.created_at.desc())
        .all()
    )

    response_list = [
        ResumeBuilderResponse(
            id=str(r.id),
            title=r.title,
            generated_content=r.generated_content,
            preview_html=None,  # Don't return large HTML in list view
            created_at=r.created_at,
        )
        for r in resumes
    ]

    return GeneratedResumeListResponse(resumes=response_list, total=len(response_list))


# ---------------------------------------------------------------------------
# GET /{id}
# ---------------------------------------------------------------------------
@router.get("/{resume_id}", response_model=ResumeBuilderResponse)
async def get_generated_resume(
    resume_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Retrieve a specific generated resume by ID."""
    resume = (
        db.query(GeneratedResume)
        .filter(
            GeneratedResume.id == resume_id,
            GeneratedResume.user_id == str(current_user.id),
        )
        .first()
    )
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Generated resume not found.",
        )

    # For a single fetch, return the full preview_html if it's stored in generated_content
    preview_html = None
    if isinstance(resume.generated_content, dict):
        preview_html = resume.generated_content.get("preview_html")

    return ResumeBuilderResponse(
        id=str(resume.id),
        title=resume.title,
        generated_content=resume.generated_content,
        preview_html=preview_html,
        created_at=resume.created_at,
    )


# ---------------------------------------------------------------------------
# DELETE /{id}
# ---------------------------------------------------------------------------
@router.delete("/{resume_id}", response_model=dict)
async def delete_generated_resume(
    resume_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a specific generated resume."""
    resume = (
        db.query(GeneratedResume)
        .filter(
            GeneratedResume.id == resume_id,
            GeneratedResume.user_id == str(current_user.id),
        )
        .first()
    )
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Generated resume not found.",
        )

    db.delete(resume)
    db.commit()

    return {"message": "Generated resume deleted successfully.", "id": resume_id}
