"""Budget settings, plus a suggested budget built from the user's own numbers."""
from typing import Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from .. import db
from ..auth import get_current_user
from ..services.engine import simulate_strategy

router = APIRouter()

# Category names match the ones offered when adding a transaction.
CATEGORIES = [
    ("housing", "Housing", "Home"), ("groceries", "Groceries", "ShoppingBag"),
    ("utilities", "Utilities", "Zap"), ("transportation", "Transportation", "Car"),
    ("healthcare", "Healthcare", "HeartPulse"), ("dining", "Food & Dining", "Utensils"),
    ("shopping", "Shopping", "ShoppingBag"), ("entertainment", "Entertainment", "Film"),
    ("subscriptions", "Subscriptions", "Sparkles"),
]
FLEXIBLE = {"groceries", "transportation", "dining", "shopping", "entertainment", "subscriptions"}
TRIM = {"aggressive": 0.20, "balanced": 0.10, "relaxed": 0.05}


class BudgetPlannerPayload(BaseModel):
    monthly_income: float = Field(default=0, ge=0)
    pay_frequency: str = "monthly"
    budget_mode: str = "custom"  # "custom" or "auto_debt"
    categories: List[dict] = []
    total_budget: float = 0.0
    debt_strategy_target: float = 0.0
    needs: Optional[List[dict]] = None
    wants: Optional[List[dict]] = None
    custom_cuts: Optional[Dict[str, float]] = None
    extra_to_debt: Optional[float] = 0.0


class AutoBuildRequest(BaseModel):
    strategy_intensity: str = "balanced"  # "aggressive", "balanced", "relaxed"


def empty_categories():
    return [{"id": i, "name": n, "icon": icon, "spent": 0, "budget": 0} for i, n, icon in CATEGORIES]


async def _saved(user_id):
    row = await db.fetchrow("select budget_planner from profiles where id = $1", user_id)
    return row["budget_planner"] or {}


@router.get("/user/budget-planner")
async def get_budget_planner(user: dict = Depends(get_current_user)):
    saved = await _saved(user["user_id"])
    debts = await db.user_debts(user["user_id"])
    return {
        "monthly_income": 0, "pay_frequency": "monthly", "budget_mode": "custom", "total_budget": 0,
        **saved,
        "categories": saved.get("categories") or empty_categories(),
        "debt_minimums": round(sum(d["min_payment"] for d in debts), 2),
        "debt_count": len(debts),
    }


@router.put("/user/budget-planner")
async def update_budget_planner(payload: BudgetPlannerPayload, user: dict = Depends(get_current_user)):
    data = payload.model_dump()
    await db.execute("update profiles set budget_planner = $2 where id = $1", user["user_id"], data)
    return {"success": True, "budget": data}


@router.post("/user/budget-planner/auto-build")
async def auto_build_budget(payload: Optional[AutoBuildRequest] = None, user: dict = Depends(get_current_user)):
    """Suggest category limits from this month's spending and price the money freed up."""
    intensity = payload.strategy_intensity if payload else "balanced"
    trim = TRIM.get(intensity, TRIM["balanced"])
    saved = await _saved(user["user_id"])
    income = float(saved.get("monthly_income") or 0)
    spent = {r["category"]: r["total"] for r in await db.fetch(
        """select category, sum(amount) as total from transactions
           where user_id = $1 and is_spending and amount > 0
             and date_trunc('month', date) = date_trunc('month', current_date)
           group by category""", user["user_id"])}
    if not income or not spent:
        raise HTTPException(400, "Add your monthly income and some of this month's transactions first.")

    categories = []
    for c in saved.get("categories") or empty_categories():
        actual = float(spent.get(c["name"], 0))
        if not actual:  # nothing recorded yet: leave the user's own limit alone
            categories.append({**c, "spent": 0})
            continue
        limit = actual * (1 - trim) if c["id"] in FLEXIBLE else actual
        categories.append({**c, "spent": actual, "budget": round(limit, 2), "auto_recommended": True})

    debts = await db.user_debts(user["user_id"])
    minimums = sum(d["min_payment"] for d in debts)
    total = sum(c["budget"] for c in categories)
    surplus = round(max(0.0, income - total - minimums), 2)
    before = simulate_strategy(debts, "avalanche", 0)
    after = simulate_strategy(debts, "avalanche", surplus)
    return {
        "monthly_income": income,
        "debt_minimums": round(minimums, 2),
        "target_surplus": surplus,
        "total_budget": round(total, 2),
        "categories": categories,
        "intensity": intensity,
        "projected_months_saved": max(0, before["months"] - after["months"]),
        "projected_interest_saved": round(max(0.0, before["total_interest"] - after["total_interest"])),
        "total_monthly_payoff_power": round(minimums + surplus, 2),
    }
