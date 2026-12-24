from datetime import datetime, timezone
from typing import Dict, List, Literal, Optional

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field

from .. import db
from ..auth import get_current_user
from ..services.dates import due_day_of
from ..services.engine import simulate_strategy

router = APIRouter()


class StrategyRequest(BaseModel):
    strategy: Literal["avalanche", "snowball", "highest_payment", "custom"]
    extra_payment: float = Field(default=0, ge=0)
    custom_order: Optional[List[str]] = None  # debt ids in priority order
    per_debt_extra: Optional[Dict[str, float]] = None  # debt_id -> extra $/mo


@router.post("/strategies/calculate")
async def calculate_strategy(req: StrategyRequest, user: dict = Depends(get_current_user)):
    result = simulate_strategy(await db.user_debts(user["user_id"]), req.strategy,
                               req.extra_payment, req.custom_order, req.per_debt_extra)
    result["strategy"] = req.strategy
    result["extra_payment"] = req.extra_payment
    return result


@router.post("/strategies/compare")
async def compare_strategies(extra_payment: float = Query(0, ge=0), user: dict = Depends(get_current_user)):
    debts = await db.user_debts(user["user_id"])
    results = {s: simulate_strategy(debts, s, extra_payment)
               for s in ("avalanche", "snowball", "highest_payment")}
    return {"strategies": results, "extra_payment": extra_payment}


@router.get("/strategies/monthly-instructions")
async def get_monthly_instructions(
    strategy: str = "avalanche",
    extra_payment: float = Query(0, ge=0),
    user: dict = Depends(get_current_user),
):
    today = datetime.now(timezone.utc).date()
    debts = await db.user_debts(user["user_id"])
    if not debts:
        return {
            "month": today.strftime("%B %Y"),
            "strategy": strategy,
            "strategy_label": "Save Most Money" if strategy == "avalanche" else "Fastest Motivation" if strategy == "snowball" else "Cash Flow Relief",
            "total_minimums": 0.0,
            "extra_payment": extra_payment,
            "total_budget": 0.0,
            "paid_so_far": 0.0,
            "remaining_to_pay": 0.0,
            "instructions": [],
        }

    paid_logs = await db.fetch("select * from payment_logs where user_id = $1 and year = $2 and month = $3",
                               user["user_id"], today.year, today.month)
    paid_map = {p["debt_id"]: p for p in paid_logs}

    active = [d for d in debts if float(d.get("balance", 0)) > 0]
    if strategy == "avalanche":
        priority_debt = max(active, key=lambda d: float(d.get("apr", 0))) if active else None
        strategy_label = "Save Most Money"
        reason_tpl = "Highest APR ({apr}%) — targets most expensive interest first."
    elif strategy == "snowball":
        priority_debt = min(active, key=lambda d: float(d.get("balance", 0))) if active else None
        strategy_label = "Fastest Motivation"
        reason_tpl = "Lowest balance (${balance:,.0f}) — eliminates open accounts fastest for morale."
    elif strategy == "highest_payment":
        priority_debt = max(active, key=lambda d: float(d.get("min_payment", 0))) if active else None
        strategy_label = "Cash Flow Relief"
        reason_tpl = "Largest monthly bill (${min_payment:,.0f}) — frees up monthly paycheck cash fastest."
    else:
        priority_debt = active[0] if active else None
        strategy_label = "Custom Priority"
        reason_tpl = "Priority target according to your sequence."

    instructions = []
    total_mins = 0.0
    paid_so_far = 0.0

    for d in debts:
        min_p = float(d.get("min_payment", 0) or 0)
        total_mins += min_p
        is_target = priority_debt and d["debt_id"] == priority_debt["debt_id"]
        extra_alloc = float(extra_payment) if is_target else 0.0
        total_alloc = min_p + extra_alloc

        log = paid_map.get(d["debt_id"])
        is_paid = bool(log and log.get("is_paid"))
        if is_paid:
            paid_so_far += min_p

        if is_target:
            reason = reason_tpl.format(
                apr=d.get("apr", 0),
                balance=d.get("balance", 0),
                min_payment=d.get("min_payment", 0),
            )
        else:
            reason = f"Standard minimum payment required while targeting {priority_debt['name'] if priority_debt else 'primary debt'}."

        due_day = due_day_of(d) or 15

        instructions.append({
            "debt_id": d["debt_id"],
            "name": d["name"],
            "type": d["type"],
            "balance": float(d.get("balance", 0)),
            "apr": float(d.get("apr", 0)),
            "min_payment": min_p,
            "extra_allocated": extra_alloc,
            "total_recommended": total_alloc,
            "due_date": d.get("due_date"),
            "due_day": due_day,
            "is_priority_target": bool(is_target),
            "reason": reason,
            "is_paid": is_paid,
            "auto_detected": bool(log and log.get("auto_detected")),
            "detected_source": log.get("source") if log else None,
            "detected_desc": log.get("detected_desc") if log else None,
        })

    instructions.sort(key=lambda x: (not x["is_priority_target"], x["due_day"]))
    total_budget = total_mins + float(extra_payment)

    return {
        "month": today.strftime("%B %Y"),
        "strategy": strategy,
        "strategy_label": strategy_label,
        "total_minimums": round(total_mins, 2),
        "extra_payment": round(float(extra_payment), 2),
        "total_budget": round(total_budget, 2),
        "paid_so_far": round(paid_so_far, 2),
        "remaining_to_pay": round(max(0, total_budget - paid_so_far), 2),
        "instructions": instructions,
    }
