"""Email (Resend) and SMS (Twilio) reminders. Both no-op when keys are missing."""
import asyncio
import calendar
import logging
import os
from datetime import datetime, timedelta, timezone
from typing import Optional

import resend
from twilio.rest import Client as TwilioClient

from .. import db
from .dates import due_day_of
from .templates import _reminder_html, _reminder_sms

logger = logging.getLogger("debtwise.notify")


def email_enabled() -> bool:
    return bool(os.environ.get("RESEND_API_KEY"))


def sms_enabled() -> bool:
    return all(os.environ.get(k) for k in ("TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_FROM"))


async def send_email(to: str, subject: str, html: str, text: Optional[str] = None) -> dict:
    if not email_enabled():
        return {"sent": False, "reason": "RESEND_API_KEY not configured"}
    resend.api_key = os.environ["RESEND_API_KEY"]
    params = {"from": os.environ.get("SENDER_EMAIL", "onboarding@resend.dev"),
              "to": [to], "subject": subject, "html": html}
    if text:
        params["text"] = text
    try:
        result = await asyncio.to_thread(resend.Emails.send, params)
        return {"sent": True, "id": result.get("id") if isinstance(result, dict) else None}
    except Exception as e:
        logger.warning("Email send failed: %s", e)
        return {"sent": False, "reason": "Email provider rejected the message"}


async def send_sms(to: str, body: str) -> dict:
    if not sms_enabled():
        return {"sent": False, "reason": "Twilio not configured"}
    try:
        client = TwilioClient(os.environ["TWILIO_ACCOUNT_SID"], os.environ["TWILIO_AUTH_TOKEN"])
        msg = await asyncio.to_thread(
            lambda: client.messages.create(to=to, from_=os.environ["TWILIO_FROM"], body=body))
        return {"sent": True, "sid": msg.sid}
    except Exception as e:
        logger.warning("SMS send failed: %s", e)
        return {"sent": False, "reason": "SMS provider rejected the message"}


async def run_reminder_job():
    """Notify about debts due today or in 3 days, at most once per debt and due date."""
    today = datetime.now(timezone.utc).date()
    debts = await db.fetch(
        """select d.id as debt_id, d.user_id, d.name, d.min_payment, d.due_date, d.due_day,
                  p.name as user_name, p.phone, p.notify_email, p.notify_sms, u.email
           from debts d
           join profiles p on p.id = d.user_id
           join auth.users u on u.id = d.user_id
           where d.balance > 0 and (d.due_date is not null or d.due_day is not null)""")
    for d in debts:
        for days_until in (0, 3):
            target = today + timedelta(days=days_until)
            last_day = calendar.monthrange(target.year, target.month)[1]
            if target.day != min(due_day_of(d), last_day):
                continue
            # claim first, so two server processes cannot both send
            key = f"{d['debt_id']}:{target.isoformat()}:{days_until}"
            claimed = await db.fetchrow(
                """insert into reminder_log (key, user_id, debt_id, due_date, days_until)
                   values ($1, $2, $3, $4, $5) on conflict (key) do nothing returning key""",
                key, d["user_id"], d["debt_id"], target, days_until)
            if not claimed:
                continue
            actions = []
            if d["notify_email"] and d["email"]:
                subject = (f"Payment reminder: {d['name']} due in {days_until}d" if days_until
                           else f"Payment due today: {d['name']}")
                html = _reminder_html(d["user_name"] or "there", d["name"], d["min_payment"],
                                      target.isoformat(), days_until)
                actions.append({"channel": "email", **await send_email(d["email"], subject, html)})
            if d["notify_sms"] and d["phone"]:
                text = _reminder_sms(d["name"], d["min_payment"], days_until)
                actions.append({"channel": "sms", **await send_sms(d["phone"], text)})
            await db.execute("update reminder_log set actions = $2 where key = $1", key, actions)


async def reminder_loop():
    """Wake hourly and run the job once per UTC day."""
    last_run = None
    while True:
        try:
            today = datetime.now(timezone.utc).date()
            if last_run != today:
                await run_reminder_job()
                last_run = today
        except Exception as e:
            logger.warning("Reminder loop error: %s", e)
        await asyncio.sleep(3600)
