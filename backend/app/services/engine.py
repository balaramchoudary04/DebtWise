"""Month-by-month payoff simulation (pure functions, no I/O)."""
from datetime import datetime, timezone
from typing import Dict, List, Optional


def simulate_strategy(
    debts: List[dict],
    strategy: str,
    extra_payment: float,
    custom_order: Optional[List[str]] = None,
    per_debt_extra: Optional[Dict[str, float]] = None,
):
    """Simulate month-by-month payoff. Returns schedule & summary."""
    debts = [dict(d) for d in debts if d["balance"] > 0]
    per_debt_extra = per_debt_extra or {}
    if not debts:
        return {"months": 0, "total_interest": 0.0, "total_paid": 0.0, "payoff_date": None, "schedule": [], "per_debt": []}

    # Initial copies
    state = {d["debt_id"]: {**d, "remaining": d["balance"], "paid_total": 0.0, "interest_total": 0.0, "payoff_month": None} for d in debts}

    def priority_order():
        active = [d for d in state.values() if d["remaining"] > 0.01]
        if strategy == "avalanche":
            return sorted(active, key=lambda x: (-x["apr"], -x["balance"]))
        if strategy == "snowball":
            return sorted(active, key=lambda x: (x["remaining"], -x["apr"]))
        if strategy == "highest_payment":
            return sorted(active, key=lambda x: (-x["min_payment"], -x["apr"]))
        if strategy == "custom" and custom_order:
            order = {dbt_id: i for i, dbt_id in enumerate(custom_order)}
            return sorted(active, key=lambda x: order.get(x["debt_id"], 9999))
        return active

    schedule = []
    month = 0
    max_months = 600  # 50 years cap
    while any(s["remaining"] > 0.01 for s in state.values()) and month < max_months:
        month += 1
        # Apply interest
        for s in state.values():
            if s["remaining"] > 0:
                interest = s["remaining"] * (s["apr"] / 100 / 12)
                s["remaining"] += interest
                s["interest_total"] += interest

        # Pay minimums + per-debt extra overrides
        pool = extra_payment
        for s in state.values():
            if s["remaining"] > 0:
                base = s["min_payment"] + float(per_debt_extra.get(s["debt_id"], 0) or 0)
                pay = min(base, s["remaining"])
                s["remaining"] -= pay
                s["paid_total"] += pay
            else:
                # freed minimum + freed per-debt-extra rolls into pool (snowball effect)
                pool += s["min_payment"] + float(per_debt_extra.get(s["debt_id"], 0) or 0)

        # Apply extra/freed funds in priority order
        for s in priority_order():
            if pool <= 0:
                break
            pay = min(pool, s["remaining"])
            s["remaining"] -= pay
            s["paid_total"] += pay
            pool -= pay

        # Record payoff months
        for s in state.values():
            if s["remaining"] <= 0.01 and s["payoff_month"] is None:
                s["payoff_month"] = month
                s["remaining"] = 0

        total_remaining = sum(s["remaining"] for s in state.values())
        schedule.append({
            "month": month,
            "total_remaining": round(total_remaining, 2),
        })

    total_interest = sum(s["interest_total"] for s in state.values())
    total_paid = sum(s["paid_total"] for s in state.values())

    payoff_date = None
    if month > 0:
        today = datetime.now(timezone.utc)
        year, month0 = divmod(today.year * 12 + today.month - 1 + month, 12)
        payoff_date = datetime(year, month0 + 1, 1).strftime("%b %Y")

    return {
        "months": month,
        "total_interest": round(total_interest, 2),
        "total_paid": round(total_paid, 2),
        "payoff_date": payoff_date,
        "schedule": schedule,
        "per_debt": [
            {
                "debt_id": s["debt_id"],
                "name": s["name"],
                "payoff_month": s["payoff_month"],
                "interest_paid": round(s["interest_total"], 2),
                "total_paid": round(s["paid_total"], 2),
            }
            for s in state.values()
        ],
    }
