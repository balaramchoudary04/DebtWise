from datetime import date, datetime, timezone
from typing import Literal, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from .. import config, db
from ..auth import get_current_user, is_premium

router = APIRouter()

DebtType = Literal["credit_card", "personal_loan", "car_loan", "student_loan", "mortgage", "medical", "other"]


class DebtPayload(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    type: DebtType
    balance: float = Field(gt=0, lt=1e11)
    apr: float = Field(ge=0, le=100)
    min_payment: float = Field(ge=0, lt=1e11)
    due_date: Optional[date] = Field(default=None, description="Calendar date")


class DueDayPayload(BaseModel):
    due_day: int = Field(ge=1, le=31)


def _values(p: DebtPayload):
    return p.name, p.type, p.balance, p.apr, p.min_payment, p.due_date


@router.get("/debts")
async def list_debts(user: dict = Depends(get_current_user)):
    return await db.user_debts(user["user_id"])


@router.post("/debts")
async def create_debt(payload: DebtPayload, user: dict = Depends(get_current_user)):
    async with db.pool().acquire() as conn, conn.transaction():
        if not is_premium(user):
            # lock the profile so parallel requests cannot slip past the limit
            await conn.execute("select 1 from profiles where id = $1 for update", user["user_id"])
            count = await conn.fetchval("select count(*) from debts where user_id = $1", user["user_id"])
            if count >= config.FREE_DEBT_LIMIT:
                raise HTTPException(402, f"Free plan is limited to {config.FREE_DEBT_LIMIT} debts. "
                                         "Upgrade to Premium for unlimited debts.")
        row = await conn.fetchrow(
            f"""insert into debts (user_id, name, type, balance, apr, min_payment, due_date)
                values ($1, $2, $3, $4, $5, $6, $7) returning {db.DEBT_COLUMNS}""",
            user["user_id"], *_values(payload))
    return db.to_dict(row)


# Declared before the /debts/{debt_id} routes so "history" is not read as an id.
@router.get("/debts/history")
async def get_debt_history(user: dict = Depends(get_current_user)):
    """Balance over the last six months, based only on payments actually recorded."""
    debts = await db.user_debts(user["user_id"])
    payments = await db.fetch(
        """select l.year, l.month, coalesce(l.detected_amount, d.min_payment) as amount
           from payment_logs l join debts d on d.id = l.debt_id
           where l.user_id = $1 and l.is_paid""", user["user_id"])
    current = sum(d["balance"] for d in debts)
    today = datetime.now(timezone.utc).date()

    series = []
    for back in range(5, -1, -1):
        year, month0 = divmod(today.year * 12 + today.month - 1 - back, 12)
        month = date(year, month0 + 1, 1)
        paid_later = sum(p["amount"] for p in payments if (p["year"], p["month"]) > (month.year, month.month))
        series.append({"month": month.strftime("%b %y"), "balance": round(current + paid_later, 2)})

    paid = sum(p["amount"] for p in payments)
    starting = current + paid
    return {
        "starting_balance": round(starting, 2),
        "current_balance": round(current, 2),
        "total_paid_down": round(paid, 2),
        "reduction_percentage": round(paid / starting * 100, 1) if starting > 0 else 0,
        "history": series,
    }


@router.put("/debts/{debt_id}")
async def update_debt(debt_id: UUID, payload: DebtPayload, user: dict = Depends(get_current_user)):
    row = await db.fetchrow(
        f"""update debts set name = $3, type = $4, balance = $5, apr = $6, min_payment = $7,
                   due_date = $8, due_day = null
            where id = $1 and user_id = $2 returning {db.DEBT_COLUMNS}""",
        debt_id, user["user_id"], *_values(payload))
    if row is None:
        raise HTTPException(404, "Debt not found")
    return row


@router.delete("/debts/{debt_id}")
async def delete_debt(debt_id: UUID, user: dict = Depends(get_current_user)):
    row = await db.fetchrow("delete from debts where id = $1 and user_id = $2 returning id",
                            debt_id, user["user_id"])
    if row is None:
        raise HTTPException(404, "Debt not found")
    return {"ok": True}


@router.post("/debts/{debt_id}/due-day")
async def update_debt_due_day(debt_id: UUID, req: DueDayPayload, user: dict = Depends(get_current_user)):
    row = await db.fetchrow("update debts set due_day = $3 where id = $1 and user_id = $2 returning id",
                            debt_id, user["user_id"], req.due_day)
    if row is None:
        raise HTTPException(404, "Debt not found")
    return {"success": True, "debt_id": str(debt_id), "due_day": req.due_day}
