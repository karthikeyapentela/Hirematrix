"""
User profile routes — dashboard stats, profile update, password change.
"""

from datetime import datetime
from typing import Any, Dict, List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.core.security import hash_password, verify_password
from app.models.models import Analysis, Resume, User
from app.schemas.schemas import (
    ChangePassword,
    DashboardResponse,
    MessageResponse,
    UpdateProfile,
    UserResponse,
)

router = APIRouter()


# ---------------------------------------------------------------------------
# GET /dashboard
# ---------------------------------------------------------------------------
@router.get("/dashboard", response_model=DashboardResponse)
async def get_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return aggregated statistics for the user's dashboard."""
    user_id = str(current_user.id)

    # Counts
    total_resumes = db.query(Resume).filter(Resume.user_id == user_id).count()
    total_analyses = db.query(Analysis).filter(Analysis.user_id == user_id).count()

    # Recent activity — last 10 resumes + analyses combined
    recent_resumes = (
        db.query(Resume)
        .filter(Resume.user_id == user_id)
        .order_by(Resume.created_at.desc())
        .limit(5)
        .all()
    )
    recent_analyses = (
        db.query(Analysis)
        .filter(Analysis.user_id == user_id)
        .order_by(Analysis.created_at.desc())
        .limit(5)
        .all()
    )

    recent_activity: List[Dict[str, Any]] = []
    for r in recent_resumes:
        recent_activity.append(
            {
                "type": "resume_upload",
                "id": str(r.id),
                "title": r.original_filename,
                "created_at": r.created_at.isoformat(),
            }
        )
    for a in recent_analyses:
        recent_activity.append(
            {
                "type": "analysis",
                "id": str(a.id),
                "analysis_type": a.analysis_type,
                "score": a.ats_score or a.match_percentage,
                "created_at": a.created_at.isoformat(),
            }
        )

    # Sort combined activity by created_at desc
    recent_activity.sort(key=lambda x: x["created_at"], reverse=True)
    recent_activity = recent_activity[:10]

    # ATS scores history
    ats_analyses = (
        db.query(Analysis)
        .filter(
            Analysis.user_id == user_id,
            Analysis.analysis_type == "ats",
            Analysis.ats_score.isnot(None),
        )
        .order_by(Analysis.created_at.desc())
        .limit(10)
        .all()
    )
    ats_scores_history = [
        {
            "date": a.created_at.isoformat(),
            "score": a.ats_score,
            "resume_id": str(a.resume_id),
        }
        for a in ats_analyses
    ]

    # JD match scores
    jd_analyses = (
        db.query(Analysis)
        .filter(
            Analysis.user_id == user_id,
            Analysis.analysis_type == "jd_match",
            Analysis.match_percentage.isnot(None),
        )
        .order_by(Analysis.created_at.desc())
        .limit(5)
        .all()
    )
    role_matches = [
        {
            "date": a.created_at.isoformat(),
            "match_percentage": a.match_percentage,
            "resume_id": str(a.resume_id),
        }
        for a in jd_analyses
    ]

    # Latest ATS score
    latest_ats = (
        db.query(Analysis)
        .filter(
            Analysis.user_id == user_id,
            Analysis.analysis_type == "ats",
            Analysis.ats_score.isnot(None),
        )
        .order_by(Analysis.created_at.desc())
        .first()
    )
    latest_ats_score = latest_ats.ats_score if latest_ats else None

    # Top role match from role predictions
    latest_pred = (
        db.query(Analysis)
        .filter(
            Analysis.user_id == user_id,
            Analysis.analysis_type == "role_prediction",
            Analysis.full_analysis.isnot(None),
        )
        .order_by(Analysis.created_at.desc())
        .first()
    )
    top_role = None
    if latest_pred and latest_pred.full_analysis and "roles" in latest_pred.full_analysis:
        roles = latest_pred.full_analysis["roles"]
        if roles and isinstance(roles, list) and len(roles) > 0:
            sorted_roles = sorted(roles, key=lambda x: x.get("compatibility", 0), reverse=True)
            top_role = sorted_roles[0].get("role")

    if not top_role:
        # Fallback to highest JD match
        top_jd = (
            db.query(Analysis)
            .filter(
                Analysis.user_id == user_id,
                Analysis.analysis_type == "jd_match",
                Analysis.match_percentage.isnot(None),
            )
            .order_by(Analysis.match_percentage.desc())
            .first()
        )
        if top_jd:
            top_role = "Matched Position"

    return DashboardResponse(
        total_resumes=total_resumes,
        total_analyses=total_analyses,
        recent_activity=recent_activity,
        ats_scores_history=ats_scores_history,
        role_matches=role_matches,
        latest_ats_score=latest_ats_score,
        top_role=top_role,
    )


# ---------------------------------------------------------------------------
# PUT /profile
# ---------------------------------------------------------------------------
@router.put("/profile", response_model=UserResponse)
async def update_profile(
    payload: UpdateProfile,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update the user's full name and/or email."""
    if payload.full_name is None and payload.email is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="At least one field (full_name or email) must be provided.",
        )

    if payload.email and payload.email.lower() != current_user.email:
        # Check new email is not taken
        existing = (
            db.query(User)
            .filter(User.email == payload.email.lower(), User.id != current_user.id)
            .first()
        )
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This email address is already in use by another account.",
            )
        current_user.email = payload.email.lower()

    if payload.full_name:
        current_user.full_name = payload.full_name

    current_user.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(current_user)

    return current_user


# ---------------------------------------------------------------------------
# PUT /change-password
# ---------------------------------------------------------------------------
@router.put("/change-password", response_model=MessageResponse)
async def change_password(
    payload: ChangePassword,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Change the user's password after verifying the old password."""
    if not verify_password(payload.old_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Current password is incorrect.",
        )

    if payload.old_password == payload.new_password:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="New password must be different from the current password.",
        )

    current_user.password_hash = hash_password(payload.new_password)
    current_user.updated_at = datetime.utcnow()
    db.commit()

    return MessageResponse(message="Password changed successfully.")
