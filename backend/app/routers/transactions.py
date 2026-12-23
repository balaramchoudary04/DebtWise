import uuid
from datetime import date as Date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from .. import db
from ..auth import get_current_user

router = APIRouter()


class CategoryPayload(BaseModel):
    category: str = Field(min_length=1, max_length=80)


class TransactionPayload(BaseModel):
    # the pages create the id so they can edit or delete the row right away
    transaction_id: Optional[str] = Field(default=None, pattern=r"^tx-[A-Za-z0-9-]{1,40}$")
    is_spending: bool = True
    is_internal_transfer: bool = False
    name: str = Field(min_length=1, max_length=120)
    account_name: str = Field(default="Manual entry", max_length=120)
    amount: float = Field(gt=-1e11, lt=1e11)
    date: Optional[Date] = None
    category: str = Field(default="Food & Dining", max_length=80)


COLUMNS = """user_id, transaction_id, account_id, account_name, amount, date, name, merchant_name,
             category, is_spending, is_internal_transfer, matched_debt_id, matched_debt_name, created_at"""


@router.get("/transactions")
async def list_transactions(user: dict = Depends(get_current_user)):
    return await db.fetch(f"select {COLUMNS} from transactions where user_id = $1 order by date desc limit 200",
                          user["user_id"])


@router.get("/transactions/spending-summary")
async def get_spending_summary(user: dict = Depends(get_current_user)):
    """Spending totals, excluding debt payments so they are not counted twice."""
    row = await db.fetchrow(
        """select
             coalesce(sum(amount) filter (where is_spending and amount > 0), 0) as spending,
             coalesce(sum(amount) filter (where is_internal_transfer and amount > 0), 0) as debt_payments,
             count(*) filter (where is_spending) as living,
             count(*) filter (where is_internal_transfer) as transfers
           from transactions where user_id = $1""", user["user_id"])
    return {
        "total_true_spending": round(row["spending"], 2),
        "total_debt_payments_reconciled": round(row["debt_payments"], 2),
        "avoided_double_counting_amount": round(row["debt_payments"], 2),
        "living_transactions_count": row["living"],
        "reconciled_transfers_count": row["transfers"],
    }


@router.put("/transactions/{transaction_id}/category")
async def update_transaction_category(transaction_id: str, payload: CategoryPayload,
                                      user: dict = Depends(get_current_user)):
    row = await db.fetchrow(
        "update transactions set category = $3 where user_id = $1 and transaction_id = $2 returning transaction_id",
        user["user_id"], transaction_id, payload.category)
    if row is None:
        raise HTTPException(404, "Transaction not found")
    return {"success": True, "transaction_id": transaction_id, "category": payload.category}


@router.post("/transactions")
async def create_transaction(payload: TransactionPayload, user: dict = Depends(get_current_user)):
    row = await db.fetchrow(
        f"""insert into transactions (user_id, transaction_id, name, account_name, amount, date, category,
                                      is_spending, is_internal_transfer)
            values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            on conflict (user_id, transaction_id) do nothing returning {COLUMNS}""",
        user["user_id"], payload.transaction_id or f"tx-{uuid.uuid4().hex[:12]}", payload.name,
        payload.account_name, payload.amount, payload.date or Date.today(), payload.category,
        payload.is_spending, payload.is_internal_transfer)
    if row is None:
        raise HTTPException(409, "Transaction already exists")
    return row


@router.delete("/transactions/{transaction_id}")
async def delete_transaction(transaction_id: str, user: dict = Depends(get_current_user)):
    await db.execute("delete from transactions where user_id = $1 and transaction_id = $2",
                     user["user_id"], transaction_id)
    return {"success": True}
