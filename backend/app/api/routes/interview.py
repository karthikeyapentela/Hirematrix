"""
Interview preparation routes.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.models import User
from app.schemas.schemas import InterviewPrepRequest, InterviewPrepResponse, InterviewQuestion
from app.services.ai_service import generate_interview_prep

router = APIRouter()


async def _run_interview_prep(
    company_name: str,
    role: str,
    prep_type: str,
) -> InterviewPrepResponse:
    """Shared logic for all interview prep endpoints."""
    result = await generate_interview_prep(company_name, role, prep_type)

    raw_questions = result.get("questions", [])
    questions: list[InterviewQuestion] = []
    for q in raw_questions:
        if isinstance(q, dict):
            try:
                questions.append(
                    InterviewQuestion(
                        question=q.get("question", ""),
                        answer=q.get("answer", ""),
                        category=q.get("category", prep_type.upper()),
                        difficulty=q.get("difficulty"),
                    )
                )
            except Exception:
                pass

    return InterviewPrepResponse(
        questions=questions,
        tips=result.get("tips", []),
        company_info=result.get("company_info"),
    )


# ---------------------------------------------------------------------------
# POST /prepare  — general, uses prep_type from body
# ---------------------------------------------------------------------------
@router.post("/prepare", response_model=InterviewPrepResponse)
async def prepare_interview(
    payload: InterviewPrepRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Generate tailored interview preparation questions and tips.

    prep_type can be 'hr', 'technical', or 'company_faqs'.
    """
    allowed_types = {"hr", "technical", "company_faqs"}
    if payload.prep_type not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"prep_type must be one of: {', '.join(sorted(allowed_types))}",
        )

    return await _run_interview_prep(
        company_name=payload.company_name,
        role=payload.role,
        prep_type=payload.prep_type,
    )


# ---------------------------------------------------------------------------
# POST /company-faqs
# ---------------------------------------------------------------------------
@router.post("/company-faqs", response_model=InterviewPrepResponse)
async def company_faqs(
    payload: InterviewPrepRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Generate company-specific frequently asked interview questions."""
    return await _run_interview_prep(
        company_name=payload.company_name,
        role=payload.role,
        prep_type="company_faqs",
    )


# ---------------------------------------------------------------------------
# POST /hr-questions
# ---------------------------------------------------------------------------
@router.post("/hr-questions", response_model=InterviewPrepResponse)
async def hr_questions(
    payload: InterviewPrepRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Generate HR behavioral and situational interview questions."""
    return await _run_interview_prep(
        company_name=payload.company_name,
        role=payload.role,
        prep_type="hr",
    )


# ---------------------------------------------------------------------------
# POST /technical-questions
# ---------------------------------------------------------------------------
@router.post("/technical-questions", response_model=InterviewPrepResponse)
async def technical_questions(
    payload: InterviewPrepRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Generate technical interview questions specific to the role."""
    return await _run_interview_prep(
        company_name=payload.company_name,
        role=payload.role,
        prep_type="technical",
    )
