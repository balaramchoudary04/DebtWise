"""Premium plans, paid with Stripe Checkout."""
import asyncio
import json
import logging
import os
from datetime import timedelta
from typing import Literal

import stripe
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel

from .. import config, db
from ..auth import get_current_user, is_premium

router = APIRouter()
logger = logging.getLogger("debtwise.billing")


class CheckoutPayload(BaseModel):
    package_id: Literal["monthly", "annual"]


def _stripe_key() -> str:
    key = os.environ.get("STRIPE_API_KEY")
    if not key:
        raise HTTPException(503, "Payments are not configured.")
    return key


async def grant_premium(session_id: str) -> None:
    """Add the purchased days, exactly once per checkout session."""
    async with db.pool().acquire() as conn, conn.transaction():
        txn = await conn.fetchrow(
            """update payment_transactions
               set granted = true, granted_at = now(), payment_status = 'paid',
                   status = 'complete', updated_at = now()
               where session_id = $1 and not granted
               returning user_id, days, package_id""", session_id)
        if txn is None:
            return
        await conn.execute(
            """update profiles set premium_until = greatest(premium_until, now()) + $2, plan = $3
               where id = $1""",
            txn["user_id"], timedelta(days=txn["days"]), txn["package_id"])


@router.get("/subscription/plans")
async def subscription_plans():
    return {k: {f: v[f] for f in ("amount", "currency", "label", "interval")}
            for k, v in config.SUBSCRIPTION_PACKAGES.items()}


@router.get("/subscription/me")
async def my_subscription(user: dict = Depends(get_current_user)):
    return {"premium": is_premium(user), "premium_until": user["premium_until"],
            "plan": user["plan"], "debt_limit_free": config.FREE_DEBT_LIMIT}


@router.post("/subscription/checkout")
async def subscription_checkout(payload: CheckoutPayload, user: dict = Depends(get_current_user)):
    package = config.SUBSCRIPTION_PACKAGES[payload.package_id]
    key = _stripe_key()
    try:
        session = await asyncio.to_thread(
            stripe.checkout.Session.create,
            api_key=key,
            mode="payment",
            payment_method_types=["card"],
            line_items=[{"quantity": 1, "price_data": {
                "currency": package["currency"],
                "product_data": {"name": "DebtWise Premium Plan"},
                "unit_amount": int(package["amount"] * 100)}}],
            success_url=f"{config.FRONTEND_URL}/settings?session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"{config.FRONTEND_URL}/settings?subscription=cancelled",
            customer_email=user["email"] or None,
            metadata={"user_id": user["user_id"], "package_id": payload.package_id},
        )
    except stripe.StripeError as e:
        logger.warning("Stripe checkout failed: %s", e)
        raise HTTPException(502, "Could not start checkout. Please try again.")
    await db.execute(
        """insert into payment_transactions (session_id, user_id, package_id, amount, currency, days)
           values ($1, $2, $3, $4, $5, $6)""",
        session.id, user["user_id"], payload.package_id, package["amount"],
        package["currency"], package["days"])
    return {"url": session.url, "session_id": session.id}


@router.get("/subscription/status/{session_id}")
async def subscription_status(session_id: str, user: dict = Depends(get_current_user)):
    txn = await db.fetchrow("select * from payment_transactions where session_id = $1 and user_id = $2",
                            session_id, user["user_id"])
    if not txn:
        raise HTTPException(404, "Transaction not found")
    payment_status, status = txn["payment_status"], txn["status"]
    if not txn["granted"]:
        try:
            session = await asyncio.to_thread(
                stripe.checkout.Session.retrieve, session_id, api_key=_stripe_key())
            payment_status, status = session.payment_status, session.status
        except stripe.StripeError as e:
            logger.warning("Stripe status check failed: %s", e)
            payment_status = "unpaid"  # let the page keep polling; the webhook also grants
        else:
            if payment_status == "paid":
                await grant_premium(session_id)
    return {"payment_status": payment_status, "status": status,
            "amount_total": int(txn["amount"] * 100), "currency": txn["currency"]}


@router.post("/subscription/cancel")
async def cancel_subscription(user: dict = Depends(get_current_user)):
    """Clear the plan. Premium lasts until premium_until."""
    await db.execute("update profiles set plan = null where id = $1", user["user_id"])
    return {"ok": True, "premium_until": user["premium_until"]}


@router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    secret = os.environ.get("STRIPE_WEBHOOK_SECRET")
    if not secret:
        raise HTTPException(503, "Webhook is not configured.")
    body = await request.body()
    try:
        stripe.WebhookSignature.verify_header(
            body.decode("utf-8"), request.headers.get("Stripe-Signature", ""), secret, tolerance=300)
    except (stripe.SignatureVerificationError, UnicodeDecodeError):
        raise HTTPException(400, "Invalid signature")
    event = json.loads(body)
    session = event.get("data", {}).get("object", {})
    paid_events = ("checkout.session.completed", "checkout.session.async_payment_succeeded")
    if event.get("type") in paid_events and session.get("payment_status") == "paid":
        await grant_premium(session.get("id"))
    return {"received": True}
