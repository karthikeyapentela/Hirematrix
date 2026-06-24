"""
Analysis routes — ATS score, JD match, list analyses, retrieve analysis.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.models import Analysis, Resume, User
from app.schemas.schemas import (
    ATSRequest,
    AnalysisListResponse,
    AnalysisResponse,
    JDMatchRequest,
)
from app.services.ai_service import analyze_ats_score, match_jd

router = APIRouter()


def _get_user_resume(resume_id: str, user_id: str, db: Session) -> Resume:
    """Helper to fetch a resume that belongs to the current user, or raise 404."""
    resume = (
        db.query(Resume)
        .filter(Resume.id == resume_id, Resume.user_id == user_id)
        .first()
    )
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found.",
        )
    if not resume.parsed_text:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Resume has no parsed text. Please re-upload the file.",
        )
    return resume


# ---------------------------------------------------------------------------
# POST /ats-score
# ---------------------------------------------------------------------------
@router.post("/ats-score", response_model=AnalysisResponse, status_code=status.HTTP_201_CREATED)
async def get_ats_score(
    payload: ATSRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Run ATS compatibility analysis on a resume.

    Calls Claude AI, saves the result, and returns the analysis.
    """
    resume = _get_user_resume(payload.resume_id, str(current_user.id), db)

    ai_result = await analyze_ats_score(resume.parsed_text)

    ats_score = float(ai_result.get("score", 0))
    suggestions = ai_result.get("formatting_issues", []) + ai_result.get("strengths", [])

    analysis = Analysis(
        resume_id=str(resume.id),
        user_id=str(current_user.id),
        analysis_type="ats",
        ats_score=ats_score,
        keywords_found=ai_result.get("strengths", []),
        keywords_missing=ai_result.get("formatting_issues", []),
        suggestions=suggestions,
        full_analysis=ai_result,
    )
    db.add(analysis)
    db.commit()
    db.refresh(analysis)

    return analysis


# ---------------------------------------------------------------------------
# POST /jd-match
# ---------------------------------------------------------------------------
@router.post("/jd-match", response_model=AnalysisResponse, status_code=status.HTTP_201_CREATED)
async def jd_match(
    payload: JDMatchRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Match a resume against a job description.

    Calls Claude AI, saves the result, and returns the analysis.
    """
    if not payload.jd_text.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Job description text cannot be empty.",
        )

    resume = _get_user_resume(payload.resume_id, str(current_user.id), db)

    ai_result = await match_jd(resume.parsed_text, payload.jd_text)

    analysis = Analysis(
        resume_id=str(resume.id),
        user_id=str(current_user.id),
        analysis_type="jd_match",
        match_percentage=float(ai_result.get("match_percentage", 0)),
        jd_text=payload.jd_text,
        keywords_found=ai_result.get("keywords_found", []),
        keywords_missing=ai_result.get("keywords_missing", []),
        suggestions=ai_result.get("suggestions", []),
        full_analysis=ai_result,
    )
    db.add(analysis)
    db.commit()
    db.refresh(analysis)

    return analysis


# ---------------------------------------------------------------------------
# GET /resume/{resume_id}
# ---------------------------------------------------------------------------
@router.get("/resume/{resume_id}", response_model=AnalysisListResponse)
async def list_analyses_for_resume(
    resume_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all analyses performed on a specific resume."""
    # Verify resume ownership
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

    analyses = (
        db.query(Analysis)
        .filter(Analysis.resume_id == resume_id, Analysis.user_id == str(current_user.id))
        .order_by(Analysis.created_at.desc())
        .all()
    )

    return AnalysisListResponse(
        analyses=[AnalysisResponse.model_validate(a) for a in analyses],
        total=len(analyses),
    )


# ---------------------------------------------------------------------------
# GET /{analysis_id}
# ---------------------------------------------------------------------------
@router.get("/{analysis_id}", response_model=AnalysisResponse)
async def get_analysis(
    analysis_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Retrieve a specific analysis by ID."""
    analysis = (
        db.query(Analysis)
        .filter(Analysis.id == analysis_id, Analysis.user_id == str(current_user.id))
        .first()
    )
    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis not found.",
        )
    return analysis
