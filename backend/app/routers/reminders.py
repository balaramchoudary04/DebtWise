from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends

from ..auth import get_current_user
from ..services import notify
from ..services.templates import _reminder_html, _reminder_sms

router = APIRouter()


@router.post("/reminders/test")
async def test_reminder(user: dict = Depends(get_current_user)):
    """Send a sample email and SMS to the current user."""
    due = (datetime.now(timezone.utc) + timedelta(days=3)).date().isoformat()
    email = {"sent": False, "reason": "Email notifications disabled or no email"}
    sms = {"sent": False, "reason": "SMS disabled or no phone on file"}
    if user["notify_email"] and user["email"]:
        email = await notify.send_email(
            user["email"], "DebtWise test reminder",
            _reminder_html(user["name"], "Sample Card", 150.0, due, 3),
            "DebtWise test reminder. Your email notifications are working.")
    if user["notify_sms"] and user["phone"]:
        sms = await notify.send_sms(user["phone"], _reminder_sms("Sample Card", 150.0, 3))
    return {"email_configured": notify.email_enabled(), "sms_configured": notify.sms_enabled(),
            "actions": {"email": email, "sms": sms}}
