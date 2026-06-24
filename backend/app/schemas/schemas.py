from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, EmailStr, field_validator


# ===========================================================================
# Auth Schemas
# ===========================================================================

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    full_name: str

    @field_validator("password")
    @classmethod
    def password_min_length(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v

    @field_validator("full_name")
    @classmethod
    def full_name_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Full name cannot be empty")
        return v.strip()


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: Optional[UserResponse] = None


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class ForgotPassword(BaseModel):
    email: EmailStr


class ResetPassword(BaseModel):
    token: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def password_min_length(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v


class MessageResponse(BaseModel):
    message: str


# ===========================================================================
# Resume Schemas
# ===========================================================================

class ResumeResponse(BaseModel):
    id: str
    user_id: str
    original_filename: str
    file_type: str
    file_size: Optional[int] = None
    parsed_data: Optional[Dict[str, Any]] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ResumeListResponse(BaseModel):
    resumes: List[ResumeResponse]
    total: int


# ===========================================================================
# Analysis Schemas
# ===========================================================================

class ATSRequest(BaseModel):
    resume_id: str


class JDMatchRequest(BaseModel):
    resume_id: str
    jd_text: str


class AnalysisResponse(BaseModel):
    id: str
    resume_id: str
    user_id: str
    analysis_type: str
    ats_score: Optional[float] = None
    match_percentage: Optional[float] = None
    keywords_found: Optional[List[str]] = None
    keywords_missing: Optional[List[str]] = None
    suggestions: Optional[List[str]] = None
    full_analysis: Optional[Dict[str, Any]] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class AnalysisListResponse(BaseModel):
    analyses: List[AnalysisResponse]
    total: int


# ===========================================================================
# AI Feature Schemas
# ===========================================================================

class RecommendationsRequest(BaseModel):
    resume_id: str
    target_role: str


class RecommendationsResponse(BaseModel):
    skills: List[str]
    projects: List[str]
    certifications: List[str]
    courses: List[str]
    improvements: List[str]


class SelfIntroRequest(BaseModel):
    raw_input: str
    target_role: str
    experience_level: str  # 'entry', 'mid', 'senior', 'executive'


class SelfIntroResponse(BaseModel):
    intros: List[str]
    tips: List[str]


class RolePredictionRequest(BaseModel):
    resume_id: str


class RolePredictionItem(BaseModel):
    role: str
    compatibility: int  # 0-100
    description: str
    skills_match: List[str]
    salary_range: Optional[str] = None
    growth: Optional[str] = None


class RolePredictionResponse(BaseModel):
    roles: List[RolePredictionItem]


class InterviewPrepRequest(BaseModel):
    company_name: str
    role: str
    prep_type: str  # 'hr', 'technical', 'company_faqs'


class InterviewQuestion(BaseModel):
    question: str
    answer: str
    category: str
    difficulty: Optional[str] = None


class InterviewPrepResponse(BaseModel):
    questions: List[InterviewQuestion]
    tips: List[str]
    company_info: Optional[str] = None


class CareerRoadmapRequest(BaseModel):
    resume_id: str
    target_role: str


class CareerRoadmapStep(BaseModel):
    phase: str
    duration: str
    actions: List[str]
    skills_to_learn: List[str]
    milestones: List[str]


class CareerRoadmapResponse(BaseModel):
    current_level: str
    target_role: str
    estimated_timeline: str
    steps: List[CareerRoadmapStep]
    resources: List[str]


class ResumeImproveRequest(BaseModel):
    resume_id: str
    jd_text: Optional[str] = None


class ResumeImproveResponse(BaseModel):
    overall_score: int
    improvements: List[Dict[str, Any]]
    rewritten_sections: Optional[Dict[str, str]] = None
    priority_actions: List[str]


# ===========================================================================
# Builder Schemas
# ===========================================================================

class PersonalInfo(BaseModel):
    full_name: str
    email: str
    phone: Optional[str] = None
    location: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    website: Optional[str] = None


class ExperienceItem(BaseModel):
    company: str
    role: str
    start_date: str
    end_date: Optional[str] = None
    current: bool = False
    description: Optional[str] = None
    achievements: Optional[List[str]] = None


class EducationItem(BaseModel):
    institution: str
    degree: str
    field: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    gpa: Optional[str] = None


class ProjectItem(BaseModel):
    name: str
    description: str
    technologies: Optional[List[str]] = None
    link: Optional[str] = None


class CertificationItem(BaseModel):
    name: str
    issuer: Optional[str] = None
    date: Optional[str] = None
    link: Optional[str] = None


class ResumeBuilderRequest(BaseModel):
    title: str = "My Resume"
    personal_info: Dict[str, Any]
    summary: Optional[str] = None
    experience: Optional[List[Dict[str, Any]]] = None
    education: Optional[List[Dict[str, Any]]] = None
    skills: Optional[List[str]] = None
    projects: Optional[List[Dict[str, Any]]] = None
    certifications: Optional[List[Dict[str, Any]]] = None


class ResumeBuilderResponse(BaseModel):
    id: str
    title: str
    generated_content: Optional[Dict[str, Any]] = None
    preview_html: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class GeneratedResumeListResponse(BaseModel):
    resumes: List[ResumeBuilderResponse]
    total: int


# ===========================================================================
# User / Dashboard Schemas
# ===========================================================================

class UpdateProfile(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None

    @field_validator("full_name")
    @classmethod
    def full_name_not_empty(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and not v.strip():
            raise ValueError("Full name cannot be empty")
        return v.strip() if v else v


class ChangePassword(BaseModel):
    old_password: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def password_min_length(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v


class DashboardResponse(BaseModel):
    total_resumes: int
    total_analyses: int
    recent_activity: List[Dict[str, Any]]
    ats_scores_history: List[Dict[str, Any]]
    role_matches: List[Dict[str, Any]]
    latest_ats_score: Optional[float] = None
    top_role: Optional[str] = None

