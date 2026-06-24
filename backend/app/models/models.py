import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import relationship
from sqlalchemy.types import JSON, TypeDecorator
import sqlalchemy.types as types

from app.core.database import Base


# ---------------------------------------------------------------------------
# Cross-database UUID column type
# Uses native UUID for PostgreSQL, CHAR(36) for SQLite / others
# ---------------------------------------------------------------------------
class UUIDType(TypeDecorator):
    """Platform-independent UUID type.

    Uses PostgreSQL's native UUID type when available, otherwise stores as
    CHAR(36).
    """

    impl = types.CHAR(36)
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == "postgresql":
            return dialect.type_descriptor(PG_UUID(as_uuid=True))
        else:
            return dialect.type_descriptor(types.CHAR(36))

    def process_bind_param(self, value, dialect):
        if value is None:
            return value
        if dialect.name == "postgresql":
            return str(value) if isinstance(value, str) else value
        else:
            if isinstance(value, uuid.UUID):
                return str(value)
            return str(value)

    def process_result_value(self, value, dialect):
        if value is None:
            return value
        if isinstance(value, uuid.UUID):
            return str(value)
        return str(value)


def _uuid():
    return str(uuid.uuid4())


# ---------------------------------------------------------------------------
# User
# ---------------------------------------------------------------------------
class User(Base):
    __tablename__ = "users"

    id = Column(UUIDType, primary_key=True, default=_uuid, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    resumes = relationship("Resume", back_populates="user", cascade="all, delete-orphan")
    analyses = relationship("Analysis", back_populates="user", cascade="all, delete-orphan")
    generated_resumes = relationship(
        "GeneratedResume", back_populates="user", cascade="all, delete-orphan"
    )
    reset_tokens = relationship(
        "PasswordResetToken", back_populates="user", cascade="all, delete-orphan"
    )


# ---------------------------------------------------------------------------
# PasswordResetToken
# ---------------------------------------------------------------------------
class PasswordResetToken(Base):
    __tablename__ = "password_reset_tokens"

    id = Column(UUIDType, primary_key=True, default=_uuid, index=True)
    user_id = Column(UUIDType, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    token = Column(String(255), unique=True, nullable=False, index=True)
    expires_at = Column(DateTime, nullable=False)
    used = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationship
    user = relationship("User", back_populates="reset_tokens")


# ---------------------------------------------------------------------------
# Resume
# ---------------------------------------------------------------------------
class Resume(Base):
    __tablename__ = "resumes"

    id = Column(UUIDType, primary_key=True, default=_uuid, index=True)
    user_id = Column(UUIDType, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    original_filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_type = Column(String(10), nullable=False)  # 'pdf' or 'docx'
    parsed_text = Column(Text, nullable=True)
    parsed_data = Column(JSON, nullable=True)   # structured sections from AI
    file_size = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", back_populates="resumes")
    analyses = relationship(
        "Analysis", back_populates="resume", cascade="all, delete-orphan"
    )


# ---------------------------------------------------------------------------
# Analysis
# ---------------------------------------------------------------------------
class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(UUIDType, primary_key=True, default=_uuid, index=True)
    resume_id = Column(UUIDType, ForeignKey("resumes.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(UUIDType, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    analysis_type = Column(String(50), nullable=False)  # 'ats', 'jd_match', 'full'
    ats_score = Column(Float, nullable=True)
    jd_text = Column(Text, nullable=True)
    match_percentage = Column(Float, nullable=True)
    keywords_found = Column(JSON, nullable=True)
    keywords_missing = Column(JSON, nullable=True)
    suggestions = Column(JSON, nullable=True)
    full_analysis = Column(JSON, nullable=True)  # complete AI response
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    resume = relationship("Resume", back_populates="analyses")
    user = relationship("User", back_populates="analyses")


# ---------------------------------------------------------------------------
# GeneratedResume
# ---------------------------------------------------------------------------
class GeneratedResume(Base):
    __tablename__ = "generated_resumes"

    id = Column(UUIDType, primary_key=True, default=_uuid, index=True)
    user_id = Column(UUIDType, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)
    form_data = Column(JSON, nullable=True)
    generated_content = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationship
    user = relationship("User", back_populates="generated_resumes")
