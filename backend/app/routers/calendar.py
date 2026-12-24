import calendar
from datetime import date, datetime, timezone
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from .. import db
from ..auth import get_current_user
from ..services.dates import due_day_of

router = APIRouter()


class TogglePaymentPayload(BaseModel):
    debt_id: UUID
    year: int = Field(ge=2000, le=2200)
    month: int = Field(ge=1, le=12)
    is_paid: bool


@router.get("/reminders/upcoming")
async def upcoming_reminders(user: dict = Depends(get_current_user)):
    debts = await db.user_debts(user["user_id"])
    today = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    reminders = []
    for d in debts:
        due_day = due_day_of(d)
        if not due_day:
            continue

        year, month = today.year, today.month
        # Clamp to last valid day of month (handle Feb / 30-day months)
        last_day = calendar.monthrange(year, month)[1]
        target_day = min(due_day, last_day)
        due = today.replace(year=year, month=month, day=target_day)
        if due < today:
            if month == 12:
                year, month = year + 1, 1
            else:
                month += 1
            last_day = calendar.monthrange(year, month)[1]
            target_day = min(due_day, last_day)
            due = today.replace(year=year, month=month, day=target_day)
        days_until = (due - today).days
        reminders.append({
            "debt_id": d["debt_id"],
            "name": d["name"],
            "type": d["type"],
            "min_payment": d["min_payment"],
            "due_date": due.strftime("%Y-%m-%d"),
            "days_until": days_until,
        })
    reminders.sort(key=lambda x: x["days_until"])
    return reminders


@router.get("/calendar/month")
async def get_calendar_month(
    year: Optional[int] = Query(None, ge=2000, le=2200),
    month: Optional[int] = Query(None, ge=1, le=12),
    user: dict = Depends(get_current_user),
):
    today = datetime.now(timezone.utc).date()
    target_year = year or today.year
    target_month = month or today.month

    debts = await db.user_debts(user["user_id"])
    paid_logs = await db.fetch("select * from payment_logs where user_id = $1 and year = $2 and month = $3",
                               user["user_id"], target_year, target_month)
    paid_map = {p["debt_id"]: p for p in paid_logs}

    last_day_of_month = calendar.monthrange(target_year, target_month)[1]
    events = []
    total_due = 0.0
    total_paid = 0.0

    highest_apr_id = max(debts, key=lambda d: d.get("apr", 0))["debt_id"] if debts else None

    for d in debts:
        min_pay = float(d.get("min_payment", 0) or 0)
        total_due += min_pay

        due_day = due_day_of(d)
        day = min(due_day or 15, last_day_of_month)
        due_date_obj = date(target_year, target_month, day)
        due_date_str = due_date_obj.strftime("%Y-%m-%d")

        log = paid_map.get(d["debt_id"])
        is_paid = bool(log and log.get("is_paid"))
        if is_paid:
            total_paid += min_pay

        if is_paid:
            status = "paid"
        elif due_date_obj < today:
            status = "overdue"
        elif due_date_obj == today:
            status = "due_today"
        elif 0 < (due_date_obj - today).days <= 3:
            status = "due_soon"
        else:
            status = "upcoming"

        is_plaid = bool(d.get("plaid_account_id"))

        events.append({
            "debt_id": d["debt_id"],
            "name": d["name"],
            "type": d["type"],
            "balance": float(d.get("balance", 0)),
            "apr": float(d.get("apr", 0)),
            "min_payment": min_pay,
            "due_date": due_date_str,
            "day": day,
            "is_paid": is_paid,
            "paid_at": log.get("paid_at") if log else None,
            "status": status,
            "is_plaid": is_plaid,
            "is_priority": d["debt_id"] == highest_apr_id,
            "days_until": (due_date_obj - today).days,
            "auto_detected": bool(log and log.get("auto_detected")),
            "detected_source": log.get("source") if log else None,
            "detected_desc": log.get("detected_desc") if log else None,
            "detected_amount": float((log or {}).get("detected_amount") or min_pay),
        })

    events.sort(key=lambda x: (x["day"], x["name"]))

    return {
        "year": target_year,
        "month": target_month,
        "total_due": round(total_due, 2),
        "total_paid": round(total_paid, 2),
        "total_remaining": round(max(0, total_due - total_paid), 2),
        "paid_count": sum(1 for e in events if e["is_paid"]),
        "total_count": len(events),
        "events": events,
    }


@router.post("/calendar/toggle-paid")
async def toggle_calendar_paid(req: TogglePaymentPayload, user: dict = Depends(get_current_user)):
    # the select makes sure the debt belongs to the caller
    result = await db.execute(
        """insert into payment_logs (user_id, debt_id, year, month, is_paid, paid_at)
           select user_id, id, $3, $4, $5, case when $5 then now() end
           from debts where id = $2 and user_id = $1
           on conflict (user_id, debt_id, year, month) do update
           set is_paid = excluded.is_paid, paid_at = excluded.paid_at, updated_at = now()""",
        user["user_id"], req.debt_id, req.year, req.month, req.is_paid)
    if result.endswith(" 0"):
        raise HTTPException(404, "Debt not found")
    return {"success": True, "debt_id": str(req.debt_id), "is_paid": req.is_paid}
