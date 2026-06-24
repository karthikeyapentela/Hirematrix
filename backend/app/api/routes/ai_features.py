"""
AI feature routes — recommendations, self-intro, role prediction, career roadmap,
resume improvement.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.models import Resume, User
from app.schemas.schemas import (
    CareerRoadmapRequest,
    CareerRoadmapResponse,
    CareerRoadmapStep,
    RecommendationsRequest,
    RecommendationsResponse,
    ResumeImproveRequest,
    ResumeImproveResponse,
    RolePredictionItem,
    RolePredictionRequest,
    RolePredictionResponse,
    SelfIntroRequest,
    SelfIntroResponse,
)
from app.services.ai_service import (
    generate_career_roadmap,
    generate_recommendations,
    generate_resume_improvements,
    generate_self_intro,
    predict_roles,
)

router = APIRouter()


def _get_user_resume_with_text(resume_id: str, user_id: str, db: Session) -> Resume:
    """Fetch resume by id for user, assert parsed_text is present."""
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
# POST /recommendations
# ---------------------------------------------------------------------------
@router.post("/recommendations", response_model=RecommendationsResponse)
async def get_recommendations(
    payload: RecommendationsRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Generate skill, project, certification, and course recommendations
    tailored to a target role."""
    resume = _get_user_resume_with_text(payload.resume_id, str(current_user.id), db)
    result = await generate_recommendations(resume.parsed_text, payload.target_role)
    return RecommendationsResponse(**result)


# ---------------------------------------------------------------------------
# POST /self-intro
# ---------------------------------------------------------------------------
@router.post("/self-intro", response_model=SelfIntroResponse)
async def get_self_intro(
    payload: SelfIntroRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Generate 3 professional self-introduction variants from raw input."""
    if not payload.raw_input.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="raw_input cannot be empty.",
        )
    result = await generate_self_intro(
        payload.raw_input, payload.target_role, payload.experience_level
    )
    return SelfIntroResponse(**result)


# ---------------------------------------------------------------------------
# POST /role-prediction
# ---------------------------------------------------------------------------
@router.post("/role-prediction", response_model=RolePredictionResponse)
async def get_role_prediction(
    payload: RolePredictionRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Predict the top 5 most compatible job roles based on the resume."""
    resume = _get_user_resume_with_text(payload.resume_id, str(current_user.id), db)
    result = await predict_roles(resume.parsed_text)

    raw_roles = result.get("roles", [])
    roles = []
    for r in raw_roles:
        if isinstance(r, dict):
            try:
                roles.append(
                    RolePredictionItem(
                        role=r.get("role", "Unknown"),
                        compatibility=int(r.get("compatibility", 50)),
                        description=r.get("description", ""),
                        skills_match=r.get("skills_match", []),
                        salary_range=r.get("salary_range"),
                        growth=r.get("growth"),
                    )
                )
            except Exception:
                pass

    return RolePredictionResponse(roles=roles)


# ---------------------------------------------------------------------------
# POST /career-roadmap
# ---------------------------------------------------------------------------
@router.post("/career-roadmap", response_model=CareerRoadmapResponse)
async def get_career_roadmap(
    payload: CareerRoadmapRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Generate a step-by-step career roadmap to reach a target role."""
    resume = _get_user_resume_with_text(payload.resume_id, str(current_user.id), db)
    result = await generate_career_roadmap(resume.parsed_text, payload.target_role)

    raw_steps = result.get("steps", [])
    steps = []
    for s in raw_steps:
        if isinstance(s, dict):
            try:
                steps.append(
                    CareerRoadmapStep(
                        phase=s.get("phase", ""),
                        duration=s.get("duration", ""),
                        actions=s.get("actions", []),
                        skills_to_learn=s.get("skills_to_learn", []),
                        milestones=s.get("milestones", []),
                    )
                )
            except Exception:
                pass

    return CareerRoadmapResponse(
        current_level=result.get("current_level", ""),
        target_role=payload.target_role,
        estimated_timeline=result.get("estimated_timeline", ""),
        steps=steps,
        resources=result.get("resources", []),
    )


# ---------------------------------------------------------------------------
# POST /resume-improve
# ---------------------------------------------------------------------------
@router.post("/resume-improve", response_model=ResumeImproveResponse)
async def get_resume_improvements(
    payload: ResumeImproveRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Generate specific improvement suggestions for a resume,
    optionally aligned with a job description."""
    resume = _get_user_resume_with_text(payload.resume_id, str(current_user.id), db)
    jd_text = payload.jd_text or ""
    result = await generate_resume_improvements(resume.parsed_text, jd_text)

    return ResumeImproveResponse(
        overall_score=result.get("overall_score", 60),
        improvements=result.get("improvements", []),
        rewritten_sections=result.get("rewritten_sections", {}),
        priority_actions=result.get("priority_actions", []),
    )
