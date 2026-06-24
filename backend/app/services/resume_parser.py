"""
Resume parser service.
Supports PDF (pdfplumber with PyMuPDF fallback) and DOCX files.
Extracts raw text and detects common resume sections.
"""

import logging
import re
from typing import Dict, Optional

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# PDF helpers
# ---------------------------------------------------------------------------

def extract_text_from_pdf(file_path: str) -> str:
    """Extract text from a PDF file.

    Tries pdfplumber first for better layout preservation.
    Falls back to PyMuPDF (fitz) if pdfplumber fails or returns empty text.
    """
    text = ""

    # Attempt 1: pdfplumber
    try:
        import pdfplumber

        with pdfplumber.open(file_path) as pdf:
            pages_text = []
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    pages_text.append(page_text)
            text = "\n".join(pages_text).strip()
        if text:
            logger.debug("pdfplumber extracted %d chars from %s", len(text), file_path)
            return text
    except Exception as e:
        logger.warning("pdfplumber failed for %s: %s", file_path, e)

    # Attempt 2: PyMuPDF fallback
    try:
        import fitz  # PyMuPDF

        doc = fitz.open(file_path)
        pages_text = []
        for page in doc:
            pages_text.append(page.get_text("text"))
        doc.close()
        text = "\n".join(pages_text).strip()
        logger.debug("PyMuPDF extracted %d chars from %s", len(text), file_path)
        return text
    except Exception as e:
        logger.error("PyMuPDF also failed for %s: %s", file_path, e)

    return text


# ---------------------------------------------------------------------------
# DOCX helpers
# ---------------------------------------------------------------------------

def extract_text_from_docx(file_path: str) -> str:
    """Extract text from a DOCX file using python-docx.

    Reads all paragraphs and table cells.
    """
    try:
        from docx import Document

        doc = Document(file_path)
        parts: list[str] = []

        # Paragraphs
        for para in doc.paragraphs:
            stripped = para.text.strip()
            if stripped:
                parts.append(stripped)

        # Tables
        for table in doc.tables:
            for row in table.rows:
                row_text = "\t".join(
                    cell.text.strip() for cell in row.cells if cell.text.strip()
                )
                if row_text:
                    parts.append(row_text)

        return "\n".join(parts)
    except Exception as e:
        logger.error("DOCX extraction failed for %s: %s", file_path, e)
        return ""


# ---------------------------------------------------------------------------
# Section detection
# ---------------------------------------------------------------------------

# Map of canonical section names to their regex patterns
_SECTION_PATTERNS: Dict[str, list] = {
    "contact": [
        r"\b(contact|personal\s+info(?:rmation)?|profile)\b",
    ],
    "summary": [
        r"\b(summary|objective|professional\s+summary|career\s+objective|about\s+me|profile)\b",
    ],
    "experience": [
        r"\b(experience|work\s+experience|employment|professional\s+experience|work\s+history|career\s+history)\b",
    ],
    "education": [
        r"\b(education|academic|qualification|degree|university|college)\b",
    ],
    "skills": [
        r"\b(skills|technical\s+skills|core\s+competencies|competencies|technologies|tools)\b",
    ],
    "projects": [
        r"\b(projects?|personal\s+projects?|side\s+projects?|key\s+projects?)\b",
    ],
    "certifications": [
        r"\b(certifications?|certificates?|licenses?|accreditations?|credentials?)\b",
    ],
    "awards": [
        r"\b(awards?|honors?|achievements?|accomplishments?|recognition)\b",
    ],
    "publications": [
        r"\b(publications?|papers?|research|articles?|journals?)\b",
    ],
    "languages": [
        r"\b(languages?|language\s+proficiency)\b",
    ],
    "volunteer": [
        r"\b(volunteer|volunteering|community\s+service|social\s+work)\b",
    ],
    "references": [
        r"\b(references?|referees?)\b",
    ],
}

_COMPILED_PATTERNS: Dict[str, list] = {
    section: [re.compile(p, re.IGNORECASE) for p in patterns]
    for section, patterns in _SECTION_PATTERNS.items()
}


def _is_section_header(line: str) -> Optional[str]:
    """Return the canonical section name if the line looks like a section header, else None."""
    stripped = line.strip()
    # Section headers are typically short (< 60 chars) and may be ALL CAPS or title case
    if not stripped or len(stripped) > 80:
        return None
    for section, patterns in _COMPILED_PATTERNS.items():
        for pattern in patterns:
            if pattern.search(stripped):
                return section
    return None


def detect_sections(text: str) -> Dict[str, str]:
    """Pattern-based detection of common resume sections.

    Returns a dict mapping section name → section content string.
    """
    lines = text.splitlines()
    sections: Dict[str, list] = {}
    current_section: Optional[str] = None
    current_lines: list = []

    for line in lines:
        section_name = _is_section_header(line)
        if section_name:
            # Save previous section
            if current_section is not None:
                sections.setdefault(current_section, []).extend(current_lines)
            elif current_lines:
                # Lines before first section → contact info heuristic
                sections.setdefault("contact", []).extend(current_lines)
            current_section = section_name
            current_lines = []
        else:
            current_lines.append(line)

    # Flush last section
    if current_section is not None:
        sections.setdefault(current_section, []).extend(current_lines)
    elif current_lines:
        sections.setdefault("contact", []).extend(current_lines)

    return {k: "\n".join(v).strip() for k, v in sections.items() if "\n".join(v).strip()}


# ---------------------------------------------------------------------------
# Public async API
# ---------------------------------------------------------------------------

async def parse_resume_file(file_path: str, file_type: str) -> Dict:
    """Parse a resume file and return extracted text + basic section detection.

    Args:
        file_path: Absolute path to the uploaded file.
        file_type: 'pdf' or 'docx'

    Returns:
        dict with keys:
            text  (str)  — raw text content
            sections (dict) — detected sections keyed by section name
    """
    file_type = file_type.lower().lstrip(".")

    if file_type == "pdf":
        text = extract_text_from_pdf(file_path)
    elif file_type in ("docx", "doc"):
        text = extract_text_from_docx(file_path)
    else:
        logger.warning("Unsupported file type: %s — returning empty parse", file_type)
        return {"text": "", "sections": {}}

    sections = detect_sections(text)

    return {
        "text": text,
        "sections": sections,
    }
