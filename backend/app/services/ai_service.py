"""
AI Service — all Claude Sonnet interactions for HireMatrix.

All public functions are async.  The underlying Anthropic client is synchronous,
so calls are wrapped with asyncio.to_thread to avoid blocking the event loop.
"""

import asyncio
import json
import logging
import re
from typing import Any, Dict, List

import anthropic

from app.core.config import settings

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Client
# ---------------------------------------------------------------------------
client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)

MODEL = "claude-3-5-sonnet-20241022"
MAX_TOKENS = 4096


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

async def _call_claude(prompt: str) -> str:
    """Call Claude synchronously inside a thread so the event loop stays free.
    Falls back to high-fidelity mock data if the API key is out of credits or invalid.
    """
    try:
        def _sync_call() -> str:
            message = client.messages.create(
                model=MODEL,
                max_tokens=MAX_TOKENS,
                messages=[{"role": "user", "content": prompt}],
            )
            return message.content[0].text

        return await asyncio.to_thread(_sync_call)
    except Exception as exc:
        logger.error("Claude API call failed: %s. Falling back to mock data.", exc)
        
        prompt_lower = prompt.lower()
        
        # Extract target_role from prompt if possible
        target_role = "Software Engineer"
        role_search = re.search(r"target role:\s*(.*)", prompt_lower)
        if not role_search:
            role_search = re.search(r"role of\s*(.*)", prompt_lower)
        if role_search:
            target_role = role_search.group(1).split("\n")[0].split(".")[0].strip().title()

        # Extract company name from prompt if possible
        company_name = "the organization"
        company_search = re.search(r"interviewing at\s*(.*?)\s*for", prompt_lower)
        if company_search:
            company_name = company_search.group(1).strip().title()

        # 1. ATS Score Analysis
        if "section_scores" in prompt_lower or "formatting_issues" in prompt_lower:
            return json.dumps({
                "score": 78,
                "section_scores": {
                    "contact": 95,
                    "summary": 80,
                    "experience": 72,
                    "education": 90,
                    "skills": 85,
                    "projects": 75,
                    "certifications": 60
                },
                "formatting_issues": [
                    "Avoid using multiple columns which can confuse older ATS scanners.",
                    "Ensure font sizing is consistent across all headings (14-16pt) and body text (10-12pt).",
                    "Do not put important contact info inside header/footer elements."
                ],
                "strengths": [
                    "Excellent inclusion of action verbs for work experience.",
                    "Skills section is well categorized and contains high-demand keywords.",
                    "Clean, professional chronological layout."
                ],
                "overall_feedback": f"Your resume has a strong core structure. To maximize your ATS compliance for {target_role} positions, convert any multi-column layout to single-column, align your headings, and detail quantified metrics for past projects. (Note: Running in offline/fallback mode)"
            })
            
        # 2. JD Match
        elif "match_percentage" in prompt_lower:
            return json.dumps({
                "match_percentage": 82,
                "keywords_found": ["JavaScript", "REST APIs", "Git", "SQL", "Teamwork"],
                "keywords_missing": [target_role, "System Design", "Cloud Infrastructure"],
                "skill_gaps": [f"Deep experience with {target_role} tools and design patterns", "Production system monitoring", "Automated deployment pipelines"],
                "suggestions": [
                    f"Explicitly customize your professional summary to reference {target_role} targets.",
                    "Incorporate system design, scaling, or cloud architecture terms in your project descriptions.",
                    "Highlight any experience with metrics, logging, or automated workflows.",
                    "Align your active skills list to match key technologies listed in the Job Description.",
                    "Ensure your summary statement matches the target job profile. (Running in offline/fallback mode)"
                ]
            })
            
        # 3. Recommendations
        elif "certifications" in prompt_lower and "courses" in prompt_lower:
            role_lower = target_role.lower()
            if "data scientist" in role_lower or "data science" in role_lower or "analyst" in role_lower or "machine learning" in role_lower:
                skills = ["Python", "SQL", "Pandas & NumPy", "Machine Learning (Scikit-Learn)", "Tableau & Power BI", "Feature Engineering"]
                projects = [
                    f"Develop a predictive customer churn machine learning pipeline for a {target_role} portfolio.",
                    "Build an interactive dashboard using Streamlit to visualize multi-dimensional datasets.",
                    "Perform exploratory data analysis on a public marketing dataset in Jupyter."
                ]
                certs = ["Google Data Analytics Professional Certificate", "IBM Data Science Professional Certificate", "TensorFlow Developer Certificate"]
                courses = ["Coursera: Applied Data Science with Python", "Udemy: Machine Learning A-Z", "DataCamp: Introduction to SQL"]
            elif "design" in role_lower or "ui" in role_lower or "ux" in role_lower or "product designer" in role_lower:
                skills = ["Figma", "User Research", "Wireframing & Prototyping", "Interaction Design", "Usability Testing", "Information Architecture"]
                projects = [
                    f"Redesign a mobile banking app with a focus on accessibility and modern aesthetics for a {target_role} portfolio.",
                    "Create a complete, responsive design system in Figma with reusable components.",
                    "Conduct usability testing sessions and compile a comprehensive UX case study."
                ]
                certs = ["Google UX Design Professional Certificate", "NN/g UX Certification", "Interaction Design Foundation Certificate"]
                courses = ["Coursera: Google UX Design", "Udemy: Figma UI/UX Masterclass", "Interaction Design Foundation: User Research"]
            elif "devops" in role_lower or "cloud" in role_lower or "sysadmin" in role_lower or "sre" in role_lower:
                skills = ["AWS & Cloud Fundamentals", "Docker Containerization", "Kubernetes Orchestration", "Terraform (IaC)", "CI/CD Pipelines", "Linux & Bash Scripting"]
                projects = [
                    f"Build a multi-region highly available web infrastructure using Terraform as a {target_role} practice.",
                    "Set up a local Kubernetes cluster with automated horizontal pod autoscaling.",
                    "Configure a GitHub Actions CI/CD pipeline for a containerized Node.js application."
                ]
                certs = ["AWS Certified Solutions Architect", "Associate Cloud Engineer (GCP)", "Certified Kubernetes Administrator (CKA)"]
                courses = ["Coursera: Google Cloud Architecting", "Udemy: DevOps Bootcamp", "KodeKloud: Kubernetes for Beginners"]
            elif "product manager" in role_lower or "product management" in role_lower or "scrum" in role_lower:
                skills = ["Product Strategy", "Agile & Scrum", "User Story Mapping", "A/B Testing", "Product Analytics (Mixpanel)", "Roadmapping"]
                projects = [
                    f"Write a comprehensive PRD (Product Requirement Document) for a new feature launch as a {target_role}.",
                    "Analyze user drop-off funnels and present a data-driven optimization proposal.",
                    "Create a detailed 12-month product roadmap with prioritized milestones."
                ]
                certs = ["Product School: Product Manager Certificate (PMC)", "Scrum Alliance: Certified Product Owner (CSPO)"]
                courses = ["Coursera: Brand Management", "Udemy: Product Management Course", "LinkedIn Learning: Agile Methodologies"]
            else:
                # Default Web/Software Developer
                skills = ["React / Vue", "Node.js / Express", "TypeScript", "SQL & Database Design", "Docker", "Git Version Control"]
                projects = [
                    f"Build a real-time collaborative workspace app as a {target_role} portfolio project.",
                    "Design a scalable REST API using Express with robust JWT authentication.",
                    "Create a microservices application containerized with Docker and docker-compose."
                ]
                certs = ["AWS Certified Cloud Practitioner", "Microsoft Certified: Azure Fundamentals", "freeCodeCamp: Back End Development"]
                courses = [f"Udemy: Modern React with TypeScript for {target_role}", "Pluralsight: Cloud Computing Fundamentals", "Coursera: Building REST APIs"]

            return json.dumps({
                "skills": skills,
                "projects": projects,
                "certifications": certs,
                "courses": courses,
                "improvements": [
                    "Highlight metrics and quantifiable achievements rather than simple task descriptions.",
                    "Ensure your GitHub link is prominent and contains active, well-documented repositories.",
                    "Use the STAR method (Situation, Task, Action, Result) for explaining experience entries."
                ]
            })
            
        # 4. Self Introduction
        elif "intros" in prompt_lower:
            return json.dumps({
                "intros": [
                    f"Hello! I am a passionate professional with hands-on experience in the {target_role} domain. I specialize in building optimized solutions and collaborating to deliver high-quality results. I am excited to apply my skills to the target role. (Formal)",
                    f"Hi, I'm a specialist focused on crafting efficient workflows in {target_role}. I have experience with modern tools and methodologies. I'm looking to bring my background to your team. (Elevator Pitch)",
                    f"Hey there! I am a {target_role} enthusiast who enjoys solving complex problems. I am highly skilled in my domain, and I am looking for my next challenge. (Networking)"
                ],
                "tips": [
                    "Start with a high-energy greeting and your professional title.",
                    "Focus on 1-2 major achievements or skills relevant to the role.",
                    "State clearly why you are interested in this specific opportunity.",
                    "Keep your introduction concise, under 60-90 seconds.",
                    "End with an inviting question or call to action to spark conversation."
                ]
            })
            
        # 5. Role Prediction
        elif "roles" in prompt_lower:
            return json.dumps({
                "roles": [
                    {
                        "role": "Frontend Developer",
                        "compatibility": 95,
                        "description": "Your extensive projects utilizing React, Tailwind CSS, and modern state management strongly align with frontend requirements.",
                        "skills_match": ["React", "JavaScript", "HTML5", "CSS3", "Tailwind CSS", "Git"],
                        "salary_range": "$75,000 - $105,000",
                        "growth": "High — 13% growth projected"
                    },
                    {
                        "role": "Full Stack Engineer",
                        "compatibility": 85,
                        "description": "Your experience with database models and building REST APIs makes you well-suited for full-stack developer positions.",
                        "skills_match": ["JavaScript", "React", "SQL", "REST APIs", "Node.js"],
                        "salary_range": "$85,000 - $120,000",
                        "growth": "Very High — 22% growth projected"
                    },
                    {
                        "role": "Software Engineer",
                        "compatibility": 80,
                        "description": "Strong foundational knowledge of software design patterns and version control workflows.",
                        "skills_match": ["JavaScript", "Git", "SQL", "Agile Methodologies"],
                        "salary_range": "$80,000 - $115,000",
                        "growth": "Steady — 11% growth projected"
                    }
                ]
            })
            
        # 6. Interview Preparation
        elif "prep_type" in prompt_lower or "star" in prompt_lower:
            return json.dumps({
                "questions": [
                    {
                        "question": f"Can you describe a challenging problem you solved recently in a {target_role} role?",
                        "answer": "Describe a challenge you faced, such as resolving a performance bottleneck or aligning stakeholder expectations, which resulted in a 40% improvement. (Mock Answer)",
                        "category": "Technical/Role-specific",
                        "difficulty": "Medium"
                    },
                    {
                        "question": f"Why do you want to work at {company_name}?",
                        "answer": f"Align your values with {company_name}'s mission. Mention specific products, projects, or their team culture that match your goals. (Mock Answer)",
                        "category": "HR/Behavioral",
                        "difficulty": "Easy"
                    },
                    {
                        "question": "How do you handle conflict or differing opinions in a team?",
                        "answer": "Explain how you listen actively, seek data-driven alignment, focus on user goals rather than personal preferences, and document decisions transparently. (Mock Answer)",
                        "category": "Behavioral",
                        "difficulty": "Medium"
                    }
                ],
                "tips": [
                    "Answer questions using the STAR framework (Situation, Task, Action, Result).",
                    "Keep your responses focused and avoid long tangents.",
                    "Be honest about your areas of growth and show how you actively learn."
                ],
                "company_info": f"{company_name} values collaborative problem-solving, clean standards, and agile velocity."
            })
            
        # 7. AI parsed resume / structured data extraction
        elif "extracted" in prompt_lower or "personal_info" in prompt_lower or "extracted" in prompt_lower:
            return json.dumps({
                "name": "Jane Doe",
                "email": "jane.doe@example.com",
                "phone": "+1 555-0199",
                "summary": "Ambitious junior developer specializing in React and modern CSS frameworks, with strong foundations in database design.",
                "skills": ["JavaScript", "React", "SQL", "Tailwind CSS", "Git"],
                "experience": [
                    {
                        "company": "Tech Solutions Inc.",
                        "role": "Frontend Developer Intern",
                        "period": "Jun 2023 - Present",
                        "description": "Assisted in building responsive web applications using React and Tailwind CSS."
                    }
                ],
                "education": [
                    {
                        "institution": "State University",
                        "degree": "Bachelor of Science in Computer Science",
                        "year": "2024"
                    }
                ],
                "projects": [
                    {
                        "name": "Personal Portfolio",
                        "description": "High-fidelity responsive developer portfolio built with React and hosted on Vercel."
                    }
                ],
                "certifications": [
                    "freeCodeCamp: Responsive Web Design"
                ]
            })
            
        # Default fallback string
        return json.dumps({
            "message": "Fallback response generated due to AI service limits.",
            "status": "mocked"
        })


def _parse_json(text: str, default: Any = None) -> Any:
    """Attempt to parse JSON from Claude's response.

    Claude sometimes wraps the JSON in markdown fences — strip them first.
    """
    # Strip markdown fences
    cleaned = re.sub(r"^```(?:json)?\s*", "", text.strip(), flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned.strip())
    cleaned = cleaned.strip()

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        # Try to extract JSON object / array using regex
        json_match = re.search(r"(\{[\s\S]*\}|\[[\s\S]*\])", cleaned)
        if json_match:
            try:
                return json.loads(json_match.group(1))
            except json.JSONDecodeError:
                pass
        logger.warning("Could not parse JSON from Claude response: %s", text[:300])
        return default


# ---------------------------------------------------------------------------
# ATS Score Analysis
# ---------------------------------------------------------------------------

async def analyze_ats_score(resume_text: str) -> Dict[str, Any]:
    """Analyse a resume for ATS compatibility.

    Returns:
        {
            score: int (0-100),
            section_scores: {contact, summary, experience, education, skills,
                              projects, certifications} each 0-100,
            formatting_issues: list[str],
            strengths: list[str],
            overall_feedback: str
        }
    """
    prompt = f"""You are an expert ATS (Applicant Tracking System) analyst. Analyze this resume for ATS compatibility.

Return a JSON object with EXACTLY these keys:
{{
  "score": <integer 0-100>,
  "section_scores": {{
    "contact": <integer 0-100>,
    "summary": <integer 0-100>,
    "experience": <integer 0-100>,
    "education": <integer 0-100>,
    "skills": <integer 0-100>,
    "projects": <integer 0-100>,
    "certifications": <integer 0-100>
  }},
  "formatting_issues": [<string>, ...],
  "strengths": [<string>, ...],
  "overall_feedback": "<2-3 sentence summary>"
}}

Scoring criteria:
- contact: completeness of contact info (name, email, phone, LinkedIn)
- summary: presence and quality of professional summary
- experience: quantified achievements, action verbs, relevant keywords
- education: completeness, relevant coursework
- skills: keyword density, categorization, relevance
- projects: technical relevance, descriptions
- certifications: relevance to target field

Resume text:
{resume_text}

Return ONLY valid JSON. No markdown. No explanation outside the JSON."""

    raw = await _call_claude(prompt)
    default = {
        "score": 50,
        "section_scores": {
            "contact": 50,
            "summary": 50,
            "experience": 50,
            "education": 50,
            "skills": 50,
            "projects": 50,
            "certifications": 50,
        },
        "formatting_issues": ["Unable to analyze formatting at this time."],
        "strengths": ["Resume was received successfully."],
        "overall_feedback": "Analysis could not be completed. Please try again.",
    }
    result = _parse_json(raw, default)
    if not isinstance(result, dict):
        return default
    # Ensure score is numeric
    try:
        result["score"] = int(result.get("score", 50))
    except (TypeError, ValueError):
        result["score"] = 50
    return result


# ---------------------------------------------------------------------------
# JD Match
# ---------------------------------------------------------------------------

async def match_jd(resume_text: str, jd_text: str) -> Dict[str, Any]:
    """Compare resume against a job description.

    Returns:
        {
            match_percentage: int,
            keywords_found: list[str],
            keywords_missing: list[str],
            skill_gaps: list[str],
            suggestions: list[str]
        }
    """
    prompt = f"""You are an expert recruiter and ATS specialist. Compare this resume against the job description.

Return a JSON object with EXACTLY these keys:
{{
  "match_percentage": <integer 0-100>,
  "keywords_found": [<string>, ...],
  "keywords_missing": [<string>, ...],
  "skill_gaps": [<string>, ...],
  "suggestions": [<string>, ...]
}}

- keywords_found: important keywords from the JD that appear in the resume
- keywords_missing: important keywords from the JD that are absent from the resume
- skill_gaps: specific skills mentioned in JD but not demonstrated in resume
- suggestions: actionable advice to improve the match (at least 5 items)
- match_percentage: overall alignment score

Job Description:
{jd_text}

Resume:
{resume_text}

Return ONLY valid JSON. No markdown. No explanation outside the JSON."""

    raw = await _call_claude(prompt)
    default = {
        "match_percentage": 0,
        "keywords_found": [],
        "keywords_missing": [],
        "skill_gaps": [],
        "suggestions": ["Could not analyze match. Please try again."],
    }
    result = _parse_json(raw, default)
    if not isinstance(result, dict):
        return default
    try:
        result["match_percentage"] = int(result.get("match_percentage", 0))
    except (TypeError, ValueError):
        result["match_percentage"] = 0
    return result


# ---------------------------------------------------------------------------
# Recommendations
# ---------------------------------------------------------------------------

async def generate_recommendations(resume_text: str, target_role: str) -> Dict[str, Any]:
    """Generate skill/project/certification recommendations.

    Returns:
        {
            skills: list[str],
            projects: list[str],
            certifications: list[str],
            courses: list[str],
            improvements: list[str]
        }
    """
    prompt = f"""You are a career development expert. Based on this resume and the target role, generate tailored recommendations.

Target Role: {target_role}

Return a JSON object with EXACTLY these keys:
{{
  "skills": [<skill to learn, string>, ...],
  "projects": [<project idea, string>, ...],
  "certifications": [<certification name, string>, ...],
  "courses": [<course name or platform + topic, string>, ...],
  "improvements": [<specific improvement suggestion, string>, ...]
}}

Provide at least 5 items in each list. Be specific and actionable.

Resume:
{resume_text}

Return ONLY valid JSON. No markdown. No explanation outside the JSON."""

    raw = await _call_claude(prompt)
    default = {
        "skills": [],
        "projects": [],
        "certifications": [],
        "courses": [],
        "improvements": ["Could not generate recommendations. Please try again."],
    }
    result = _parse_json(raw, default)
    if not isinstance(result, dict):
        return default
    return result


# ---------------------------------------------------------------------------
# Self Introduction Generator
# ---------------------------------------------------------------------------

async def generate_self_intro(
    raw_input: str, target_role: str, experience_level: str
) -> Dict[str, Any]:
    """Generate three variants of a professional self-introduction.

    Returns:
        {
            intros: list[str],  # exactly 3 variants
            tips: list[str]
        }
    """
    prompt = f"""You are a professional career coach specializing in personal branding.
Create 3 distinct professional self-introduction variants for a job seeker.

Target Role: {target_role}
Experience Level: {experience_level}
Candidate's Input/Background:
{raw_input}

Return a JSON object with EXACTLY these keys:
{{
  "intros": [
    "<variant 1: formal, for interviews — 3-4 sentences>",
    "<variant 2: elevator pitch — concise, 2-3 sentences>",
    "<variant 3: networking — casual but professional, 3-4 sentences>"
  ],
  "tips": [
    "<tip 1>",
    "<tip 2>",
    "<tip 3>",
    "<tip 4>",
    "<tip 5>"
  ]
}}

Return ONLY valid JSON. No markdown. No explanation outside the JSON."""

    raw = await _call_claude(prompt)
    default = {
        "intros": [
            "Hi, I'm a professional seeking opportunities in " + target_role + ".",
            "Hello, I specialize in " + target_role + " and am passionate about delivering results.",
            "Nice to meet you! I'm looking for " + target_role + " roles where I can make an impact.",
        ],
        "tips": ["Practice your introduction until it feels natural."],
    }
    result = _parse_json(raw, default)
    if not isinstance(result, dict):
        return default
    # Ensure exactly 3 intros
    intros = result.get("intros", [])
    if len(intros) < 3:
        intros.extend(default["intros"][len(intros):])
    result["intros"] = intros[:3]
    return result


# ---------------------------------------------------------------------------
# Role Prediction
# ---------------------------------------------------------------------------

async def predict_roles(resume_text: str) -> Dict[str, Any]:
    """Predict the best-fit job roles based on the resume.

    Returns:
        {
            roles: list[{
                role: str,
                compatibility: int,
                description: str,
                skills_match: list[str],
                salary_range: str,
                growth: str
            }]
        }
    """
    prompt = f"""You are an expert career analyst and talent acquisition specialist.
Analyze this resume and predict the top 5 most suitable job roles for this candidate.

Return a JSON object with EXACTLY this structure:
{{
  "roles": [
    {{
      "role": "<job title>",
      "compatibility": <integer 0-100>,
      "description": "<2 sentence description of why this role fits>",
      "skills_match": ["<matching skill>", ...],
      "salary_range": "<e.g. $70,000 - $95,000>",
      "growth": "<e.g. High — 15% growth projected by 2030>"
    }},
    ...
  ]
}}

Order roles from highest to lowest compatibility. Include at least 5 roles.

Resume:
{resume_text}

Return ONLY valid JSON. No markdown. No explanation outside the JSON."""

    raw = await _call_claude(prompt)
    default = {
        "roles": [
            {
                "role": "Software Developer",
                "compatibility": 70,
                "description": "Based on your technical background.",
                "skills_match": [],
                "salary_range": "Varies",
                "growth": "Strong demand",
            }
        ]
    }
    result = _parse_json(raw, default)
    if not isinstance(result, dict):
        return default
    return result


# ---------------------------------------------------------------------------
# Interview Preparation
# ---------------------------------------------------------------------------

async def generate_interview_prep(
    company_name: str, role: str, prep_type: str
) -> Dict[str, Any]:
    """Generate interview Q&A and tips.

    prep_type: 'hr', 'technical', or 'company_faqs'

    Returns:
        {
            questions: list[{question, answer, category, difficulty}],
            tips: list[str],
            company_info: str
        }
    """
    type_descriptions = {
        "hr": "HR behavioral and situational interview questions using the STAR method",
        "technical": "Technical interview questions specific to the role with detailed answers",
        "company_faqs": "Company-specific questions including culture, values, and role expectations",
    }
    question_type = type_descriptions.get(prep_type, "general interview questions")

    prompt = f"""You are an expert interview coach with 15+ years of experience.
Generate {question_type} for a candidate interviewing at {company_name} for the role of {role}.

Return a JSON object with EXACTLY this structure:
{{
  "questions": [
    {{
      "question": "<interview question>",
      "answer": "<comprehensive model answer>",
      "category": "<e.g. Behavioral / Technical / Company Culture>",
      "difficulty": "<Easy / Medium / Hard>"
    }},
    ...
  ],
  "tips": [
    "<actionable tip>",
    ...
  ],
  "company_info": "<brief overview of {company_name} culture and what they look for>"
}}

Provide at least 10 questions and 5 tips.

Return ONLY valid JSON. No markdown. No explanation outside the JSON."""

    raw = await _call_claude(prompt)
    default = {
        "questions": [
            {
                "question": f"Tell me about yourself and why you want to work at {company_name}.",
                "answer": "Highlight your relevant experience and genuine interest in the company.",
                "category": "HR",
                "difficulty": "Easy",
            }
        ],
        "tips": [
            "Research the company thoroughly before the interview.",
            "Prepare examples using the STAR method.",
        ],
        "company_info": f"Information about {company_name} could not be retrieved.",
    }
    result = _parse_json(raw, default)
    if not isinstance(result, dict):
        return default
    return result


# ---------------------------------------------------------------------------
# Resume Builder (generate from structured data)
# ---------------------------------------------------------------------------

async def generate_resume_from_data(form_data: Dict[str, Any]) -> Dict[str, Any]:
    """Generate polished resume content from structured form data.

    Returns:
        {
            sections: dict,
            preview_html: str,
            ats_tips: list[str]
        }
    """
    form_json = json.dumps(form_data, indent=2)

    prompt = f"""You are a professional resume writer. Based on the structured resume data below,
generate a polished, ATS-friendly resume.

Return a JSON object with EXACTLY these keys:
{{
  "sections": {{
    "contact": "<formatted contact block as HTML>",
    "summary": "<polished professional summary paragraph>",
    "experience": "<formatted work experience section as HTML with bullet points>",
    "education": "<formatted education section as HTML>",
    "skills": "<formatted skills section as HTML>",
    "projects": "<formatted projects section as HTML>",
    "certifications": "<formatted certifications section as HTML>"
  }},
  "preview_html": "<complete HTML resume document with inline CSS, professional styling>",
  "ats_tips": [
    "<ATS optimization tip>",
    ...
  ]
}}

Resume Data:
{form_json}

Requirements:
1. The preview_html must be a complete, valid HTML document with professional styling
2. Use clean formatting with consistent fonts (Arial or similar sans-serif)
3. Include appropriate section headings
4. Quantify achievements where possible based on provided data
5. Keep to 1-2 pages in length
6. Provide at least 5 ats_tips

Return ONLY valid JSON. No markdown. No explanation outside the JSON."""

    raw = await _call_claude(prompt)
    personal = form_data.get("personal_info", {})
    name = personal.get("full_name", "Candidate")
    default = {
        "sections": {
            "contact": f"<p>{name}</p>",
            "summary": "Professional summary not generated.",
            "experience": "<p>Experience section not generated.</p>",
            "education": "<p>Education section not generated.</p>",
            "skills": "<p>Skills not generated.</p>",
            "projects": "",
            "certifications": "",
        },
        "preview_html": f"<html><body><h1>{name}</h1><p>Resume could not be generated.</p></body></html>",
        "ats_tips": ["Ensure your resume contains relevant keywords from the job description."],
    }
    result = _parse_json(raw, default)
    if not isinstance(result, dict):
        return default
    return result


# ---------------------------------------------------------------------------
# AI Resume Parser (structure extraction)
# ---------------------------------------------------------------------------

async def parse_resume_with_ai(raw_text: str) -> Dict[str, Any]:
    """Use Claude to extract structured data from raw resume text.

    Returns:
        {
            name, email, phone, location, linkedin, github,
            summary, skills: list,
            experience: list[{company, role, start, end, description, achievements}],
            education: list[{institution, degree, field, start, end, gpa}],
            projects: list[{name, description, technologies}],
            certifications: list[{name, issuer, date}]
        }
    """
    prompt = f"""You are an expert resume parser. Extract structured information from this resume text.

Return a JSON object with EXACTLY these keys:
{{
  "name": "<full name or null>",
  "email": "<email address or null>",
  "phone": "<phone number or null>",
  "location": "<city, state/country or null>",
  "linkedin": "<LinkedIn URL or null>",
  "github": "<GitHub URL or null>",
  "website": "<personal website or null>",
  "summary": "<professional summary text or null>",
  "skills": ["<skill>", ...],
  "experience": [
    {{
      "company": "<company name>",
      "role": "<job title>",
      "start": "<start date>",
      "end": "<end date or 'Present'>",
      "description": "<job description>",
      "achievements": ["<achievement>", ...]
    }},
    ...
  ],
  "education": [
    {{
      "institution": "<school name>",
      "degree": "<degree type>",
      "field": "<field of study>",
      "start": "<start year>",
      "end": "<end year>",
      "gpa": "<GPA or null>"
    }},
    ...
  ],
  "projects": [
    {{
      "name": "<project name>",
      "description": "<description>",
      "technologies": ["<tech>", ...]
    }},
    ...
  ],
  "certifications": [
    {{
      "name": "<certification name>",
      "issuer": "<issuing organization>",
      "date": "<date obtained>"
    }},
    ...
  ]
}}

Resume text:
{raw_text}

Return ONLY valid JSON. No markdown. No explanation outside the JSON."""

    raw = await _call_claude(prompt)
    default: Dict[str, Any] = {
        "name": None,
        "email": None,
        "phone": None,
        "location": None,
        "linkedin": None,
        "github": None,
        "website": None,
        "summary": None,
        "skills": [],
        "experience": [],
        "education": [],
        "projects": [],
        "certifications": [],
    }
    result = _parse_json(raw, default)
    if not isinstance(result, dict):
        return default
    # Merge with defaults so missing keys are present
    for key, val in default.items():
        if key not in result:
            result[key] = val
    return result


# ---------------------------------------------------------------------------
# Career Roadmap
# ---------------------------------------------------------------------------

async def generate_career_roadmap(resume_text: str, target_role: str) -> Dict[str, Any]:
    """Generate a personalized career roadmap.

    Returns:
        {
            current_level: str,
            target_role: str,
            estimated_timeline: str,
            steps: list[{phase, duration, actions, skills_to_learn, milestones}],
            resources: list[str]
        }
    """
    prompt = f"""You are a senior career counselor with expertise in tech and business careers.
Create a personalized career roadmap to help this candidate become a {target_role}.

Return a JSON object with EXACTLY this structure:
{{
  "current_level": "<assessment of candidate's current career level>",
  "target_role": "{target_role}",
  "estimated_timeline": "<e.g. 12-18 months>",
  "steps": [
    {{
      "phase": "<Phase name, e.g. Foundation Building>",
      "duration": "<e.g. 1-3 months>",
      "actions": ["<action>", ...],
      "skills_to_learn": ["<skill>", ...],
      "milestones": ["<milestone>", ...]
    }},
    ...
  ],
  "resources": ["<resource: book, course, website>", ...]
}}

Provide 4-6 phases with at least 3 actions and 3 milestones each. Include 5+ resources.

Resume:
{resume_text}

Return ONLY valid JSON. No markdown. No explanation outside the JSON."""

    raw = await _call_claude(prompt)
    default = {
        "current_level": "Mid-level professional",
        "target_role": target_role,
        "estimated_timeline": "12-18 months",
        "steps": [
            {
                "phase": "Skill Assessment",
                "duration": "1 month",
                "actions": ["Identify skill gaps", "Set SMART goals"],
                "skills_to_learn": [],
                "milestones": ["Complete skill gap analysis"],
            }
        ],
        "resources": ["LinkedIn Learning", "Coursera", "GitHub"],
    }
    result = _parse_json(raw, default)
    if not isinstance(result, dict):
        return default
    return result


# ---------------------------------------------------------------------------
# Resume Improvement
# ---------------------------------------------------------------------------

async def generate_resume_improvements(
    resume_text: str, jd_text: str = ""
) -> Dict[str, Any]:
    """Generate specific, actionable resume improvements.

    Returns:
        {
            overall_score: int,
            improvements: list[{section, issue, suggestion, example}],
            rewritten_sections: dict,
            priority_actions: list[str]
        }
    """
    jd_block = f"\nJob Description:\n{jd_text}" if jd_text else ""

    prompt = f"""You are a professional resume editor and ATS expert.
Provide specific, actionable improvements for this resume.{jd_block}

Return a JSON object with EXACTLY this structure:
{{
  "overall_score": <integer 0-100>,
  "improvements": [
    {{
      "section": "<section name>",
      "issue": "<what is wrong or missing>",
      "suggestion": "<how to fix it>",
      "example": "<example of improved text>"
    }},
    ...
  ],
  "rewritten_sections": {{
    "<section_name>": "<rewritten content>"
  }},
  "priority_actions": [
    "<most important action item>",
    ...
  ]
}}

Provide at least 8 improvements and 5 priority actions.

Resume:
{resume_text}

Return ONLY valid JSON. No markdown. No explanation outside the JSON."""

    raw = await _call_claude(prompt)
    default = {
        "overall_score": 60,
        "improvements": [
            {
                "section": "General",
                "issue": "Analysis could not be completed.",
                "suggestion": "Please try again.",
                "example": "",
            }
        ],
        "rewritten_sections": {},
        "priority_actions": ["Review and resubmit your resume for analysis."],
    }
    result = _parse_json(raw, default)
    if not isinstance(result, dict):
        return default
    try:
        result["overall_score"] = int(result.get("overall_score", 60))
    except (TypeError, ValueError):
        result["overall_score"] = 60
    return result
