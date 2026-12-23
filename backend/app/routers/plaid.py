import asyncio
import logging
import os
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from plaid.model.country_code import CountryCode
from plaid.model.item_public_token_exchange_request import ItemPublicTokenExchangeRequest
from plaid.model.item_remove_request import ItemRemoveRequest
from plaid.model.link_token_create_request import LinkTokenCreateRequest
from plaid.model.link_token_create_request_user import LinkTokenCreateRequestUser
from plaid.model.products import Products

from .. import db
from ..auth import get_current_user
from ..crypto import decrypt, encrypt
from ..services.plaid_sync import plaid_client, plaid_enabled, sync_item

router = APIRouter()
logger = logging.getLogger("debtwise.plaid")

NOT_CONFIGURED = "Account linking is not configured."


class ExchangePayload(BaseModel):
    public_token: str
    institution_name: Optional[str] = None


async def _call(method, request):
    try:
        return await asyncio.to_thread(method, request)
    except Exception as e:
        logger.warning("Plaid request failed: %s", e)
        raise HTTPException(502, "The bank connection service returned an error.")


@router.get("/plaid/status")
async def plaid_status(user: dict = Depends(get_current_user)):
    items = await db.fetch(
        """select item_id, institution_name, transactions_cursor, last_sync_at, imported_count, created_at
           from plaid_items where user_id = $1""", user["user_id"])
    return {"enabled": plaid_enabled(), "env": os.environ.get("PLAID_ENV", "sandbox"), "items": items}


@router.post("/plaid/link-token")
async def plaid_link_token(user: dict = Depends(get_current_user)):
    if not plaid_enabled():
        raise HTTPException(503, NOT_CONFIGURED)
    request = LinkTokenCreateRequest(
        user=LinkTokenCreateRequestUser(client_user_id=user["user_id"]),
        client_name="DebtWise",
        products=[Products("liabilities"), Products("transactions")],
        language="en",
        country_codes=[CountryCode("US")],
    )
    response = await _call(plaid_client().link_token_create, request)
    return {"link_token": response["link_token"], "expiration": str(response.get("expiration"))}


@router.post("/plaid/exchange")
async def plaid_exchange(payload: ExchangePayload, user: dict = Depends(get_current_user)):
    if not plaid_enabled():
        raise HTTPException(503, NOT_CONFIGURED)
    exchanged = await _call(plaid_client().item_public_token_exchange,
                            ItemPublicTokenExchangeRequest(public_token=payload.public_token))
    item = {"item_id": exchanged["item_id"],
            "access_token_encrypted": encrypt(exchanged["access_token"])}
    await db.execute(
        """insert into plaid_items (user_id, item_id, access_token_encrypted, institution_name)
           values ($1, $2, $3, $4)
           on conflict (user_id, item_id) do update set
             access_token_encrypted = excluded.access_token_encrypted,
             institution_name = excluded.institution_name""",
        user["user_id"], item["item_id"], item["access_token_encrypted"], payload.institution_name)
    return {"item_id": item["item_id"], "imported": await sync_item(user, item)}


@router.post("/plaid/sync")
async def plaid_sync_all(user: dict = Depends(get_current_user)):
    items = await db.fetch("select item_id, access_token_encrypted from plaid_items where user_id = $1",
                           user["user_id"])
    total = 0
    for item in items:
        total += await sync_item(user, item)
    return {"items": len(items), "imported": total}


@router.post("/plaid/reconcile-transfers")
async def plaid_reconcile_transfers(user: dict = Depends(get_current_user)):
    accounts = await db.fetch("select plaid_account_id from connected_accounts where user_id = $1",
                              user["user_id"])
    today = datetime.now(timezone.utc).date()
    logs = await db.fetch(
        "select * from payment_logs where user_id = $1 and year = $2 and month = $3 and is_paid",
        user["user_id"], today.year, today.month)
    return {"ok": True, "monitored_checking_accounts": len(accounts),
            "reconciled_payments_this_month": len(logs), "reconciled_events": logs}


@router.delete("/plaid/items/{item_id}")
async def plaid_remove_item(item_id: str, user: dict = Depends(get_current_user)):
    item = await db.fetchrow("select access_token_encrypted from plaid_items where user_id = $1 and item_id = $2",
                             user["user_id"], item_id)
    if item and plaid_enabled():
        try:  # also revoke access at Plaid; still remove our copy if that fails
            await _call(plaid_client().item_remove,
                        ItemRemoveRequest(access_token=decrypt(item["access_token_encrypted"])))
        except HTTPException:
            pass
    for table, column in (("debts", "plaid_item_id"), ("connected_accounts", "plaid_item_id"),
                          ("plaid_items", "item_id")):
        await db.execute(f"delete from {table} where user_id = $1 and {column} = $2", user["user_id"], item_id)
    return {"ok": True, "deleted": 1 if item else 0}
