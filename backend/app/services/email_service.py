"""
Email service for HireMatrix.

Sends transactional emails via SMTP.
In development mode (SMTP not configured), logs the email content instead.
"""

import logging
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Optional

from app.core.config import settings

logger = logging.getLogger(__name__)


def _build_reset_html(user_name: str, reset_url: str) -> str:
    """Build the HTML body for a password reset email."""
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Reset Your Password — HireMatrix</title>
  <style>
    body {{ margin: 0; padding: 0; background-color: #f4f7f9; font-family: Arial, sans-serif; }}
    .wrapper {{ max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 8px;
                box-shadow: 0 2px 8px rgba(0,0,0,0.08); overflow: hidden; }}
    .header {{ background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 32px 40px; text-align: center; }}
    .header h1 {{ margin: 0; color: #ffffff; font-size: 26px; letter-spacing: -0.5px; }}
    .header p {{ margin: 8px 0 0; color: rgba(255,255,255,0.85); font-size: 14px; }}
    .body {{ padding: 40px; }}
    .body h2 {{ margin-top: 0; color: #1f2937; font-size: 20px; }}
    .body p {{ color: #4b5563; font-size: 15px; line-height: 1.6; }}
    .btn {{ display: inline-block; margin: 24px 0; padding: 14px 32px;
             background: #6366f1; color: #ffffff !important; text-decoration: none;
             border-radius: 6px; font-size: 15px; font-weight: 600; }}
    .fallback {{ background: #f3f4f6; padding: 12px 16px; border-radius: 4px;
                  word-break: break-all; font-size: 13px; color: #374151; }}
    .footer {{ padding: 20px 40px; text-align: center; color: #9ca3af; font-size: 12px;
               border-top: 1px solid #e5e7eb; }}
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <h1>HireMatrix AI</h1>
      <p>Your AI-powered career companion</p>
    </div>
    <div class="body">
      <h2>Hi {user_name},</h2>
      <p>We received a request to reset the password for your HireMatrix account.
         Click the button below to choose a new password:</p>
      <a class="btn" href="{reset_url}">Reset My Password</a>
      <p>If the button doesn't work, copy and paste this link into your browser:</p>
      <div class="fallback">{reset_url}</div>
      <p>This link is valid for <strong>1 hour</strong>. If you did not request a
         password reset, you can safely ignore this email — your account remains secure.</p>
    </div>
    <div class="footer">
      &copy; 2024 HireMatrix AI &mdash; All rights reserved
    </div>
  </div>
</body>
</html>"""


def _build_reset_text(user_name: str, reset_url: str) -> str:
    """Plain-text fallback for the password reset email."""
    return (
        f"Hi {user_name},\n\n"
        "We received a request to reset the password for your HireMatrix account.\n\n"
        f"Reset your password here: {reset_url}\n\n"
        "This link is valid for 1 hour.\n\n"
        "If you did not request a password reset, please ignore this email.\n\n"
        "— HireMatrix AI Team"
    )


async def send_password_reset_email(
    email: str, reset_token: str, user_name: str
) -> bool:
    """Send a password reset email.

    In development mode (SMTP not configured), logs the reset URL instead.

    Args:
        email: Recipient email address.
        reset_token: The raw reset token (not hashed).
        user_name: The recipient's display name.

    Returns:
        True on success, False on failure.
    """
    reset_url = f"{settings.FRONTEND_URL}/reset-password?token={reset_token}"

    # ------------------------------------------------------------------
    # Dev mode — SMTP not configured
    # ------------------------------------------------------------------
    if not settings.SMTP_USER or not settings.SMTP_PASSWORD:
        logger.info(
            "[DEV MODE] Password reset email for <%s>:\n"
            "  Name: %s\n"
            "  Reset URL: %s",
            email,
            user_name,
            reset_url,
        )
        return True

    # ------------------------------------------------------------------
    # Production — send via SMTP
    # ------------------------------------------------------------------
    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = "Reset Your HireMatrix Password"
        msg["From"] = f"HireMatrix AI <{settings.SMTP_USER}>"
        msg["To"] = email

        part_text = MIMEText(_build_reset_text(user_name, reset_url), "plain", "utf-8")
        part_html = MIMEText(_build_reset_html(user_name, reset_url), "html", "utf-8")

        # Attach plain-text first, HTML last (preferred by clients)
        msg.attach(part_text)
        msg.attach(part_html)

        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            server.ehlo()
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(settings.SMTP_USER, [email], msg.as_string())

        logger.info("Password reset email sent to <%s>", email)
        return True

    except smtplib.SMTPAuthenticationError:
        logger.error("SMTP authentication failed. Check SMTP_USER and SMTP_PASSWORD.")
    except smtplib.SMTPException as exc:
        logger.error("SMTP error sending to <%s>: %s", email, exc)
    except Exception as exc:
        logger.error("Unexpected error sending email to <%s>: %s", email, exc)

    return False


async def send_welcome_email(email: str, user_name: str) -> bool:
    """Send a welcome email after successful registration.

    In development mode, just logs.
    """
    if not settings.SMTP_USER or not settings.SMTP_PASSWORD:
        logger.info("[DEV MODE] Welcome email for <%s> (%s)", email, user_name)
        return True

    try:
        html_body = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Welcome to HireMatrix</title>
  <style>
    body {{ margin: 0; padding: 0; background-color: #f4f7f9; font-family: Arial, sans-serif; }}
    .wrapper {{ max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 8px;
                box-shadow: 0 2px 8px rgba(0,0,0,0.08); overflow: hidden; }}
    .header {{ background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 32px 40px; text-align: center; }}
    .header h1 {{ margin: 0; color: #ffffff; font-size: 26px; }}
    .body {{ padding: 40px; }}
    .body h2 {{ margin-top: 0; color: #1f2937; }}
    .body p {{ color: #4b5563; font-size: 15px; line-height: 1.6; }}
    .footer {{ padding: 20px 40px; text-align: center; color: #9ca3af; font-size: 12px;
               border-top: 1px solid #e5e7eb; }}
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header"><h1>Welcome to HireMatrix AI 🎉</h1></div>
    <div class="body">
      <h2>Hi {user_name},</h2>
      <p>Your HireMatrix account has been created successfully. You can now:</p>
      <ul>
        <li>Upload your resume for ATS analysis</li>
        <li>Match your resume against job descriptions</li>
        <li>Get AI-powered career recommendations</li>
        <li>Prepare for interviews with tailored Q&amp;A</li>
        <li>Build a professional resume from scratch</li>
      </ul>
      <p>Get started at <a href="{settings.FRONTEND_URL}">{settings.FRONTEND_URL}</a></p>
    </div>
    <div class="footer">&copy; 2024 HireMatrix AI</div>
  </div>
</body>
</html>"""

        text_body = (
            f"Hi {user_name},\n\n"
            "Welcome to HireMatrix AI! Your account is ready.\n\n"
            f"Get started: {settings.FRONTEND_URL}\n\n"
            "— HireMatrix AI Team"
        )

        msg = MIMEMultipart("alternative")
        msg["Subject"] = "Welcome to HireMatrix AI!"
        msg["From"] = f"HireMatrix AI <{settings.SMTP_USER}>"
        msg["To"] = email
        msg.attach(MIMEText(text_body, "plain", "utf-8"))
        msg.attach(MIMEText(html_body, "html", "utf-8"))

        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            server.ehlo()
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(settings.SMTP_USER, [email], msg.as_string())

        logger.info("Welcome email sent to <%s>", email)
        return True

    except Exception as exc:
        logger.error("Failed to send welcome email to <%s>: %s", email, exc)
        return False
