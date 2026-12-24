"""Imports balances, liabilities and transactions from Plaid."""
import asyncio
import logging
import os
from datetime import date, datetime

import plaid
from plaid.api import plaid_api
from plaid.model.accounts_get_request import AccountsGetRequest
from plaid.model.liabilities_get_request import LiabilitiesGetRequest
from plaid.model.transactions_sync_request import TransactionsSyncRequest

from .. import db
from ..crypto import decrypt

logger = logging.getLogger("debtwise.plaid")


def as_date(value):
    return date.fromisoformat(str(value)[:10]) if value else None


async def log_payment(user_id, debt_id, paid_on, amount, source, description, from_account=None):
    """Mark a debt paid for the month of a payment the bank reported."""
    await db.execute(
        """insert into payment_logs (user_id, debt_id, year, month, is_paid, paid_at, auto_detected,
                                     source, matched_from_account, detected_amount, detected_date, detected_desc)
           values ($1, $2, $3, $4, true, now(), true, $5, $6, $7, $8, $9)
           on conflict (user_id, debt_id, year, month) do update set
             is_paid = true, paid_at = now(), auto_detected = true, source = excluded.source,
             matched_from_account = excluded.matched_from_account,
             detected_amount = excluded.detected_amount, detected_date = excluded.detected_date,
             detected_desc = excluded.detected_desc, updated_at = now()""",
        user_id, debt_id, paid_on.year, paid_on.month, source, from_account, amount, paid_on, description)


def plaid_enabled() -> bool:
    return all(os.environ.get(k) for k in ("PLAID_CLIENT_ID", "PLAID_SECRET", "PLAID_TOKEN_KEY"))


def plaid_client():
    env_name = os.environ.get("PLAID_ENV", "sandbox").lower()
    host_map = {
        "sandbox": plaid.Environment.Sandbox,
        "production": plaid.Environment.Production,
    }
    host = host_map.get(env_name, plaid.Environment.Sandbox)
    cfg = plaid.Configuration(
        host=host,
        api_key={
            "clientId": os.environ["PLAID_CLIENT_ID"],
            "secret": os.environ["PLAID_SECRET"],
            "plaidVersion": "2020-09-14",
        },
    )
    return plaid_api.PlaidApi(plaid.ApiClient(cfg))


async def sync_item(user: dict, item: dict) -> int:
    """Pull liabilities + accounts for one Item and upsert into debts. Returns imported count."""
    if not plaid_enabled():
        return 0
    client = plaid_client()
    access_token = decrypt(item["access_token_encrypted"])
    try:
        liab = await asyncio.to_thread(
            client.liabilities_get, LiabilitiesGetRequest(access_token=access_token)
        )
        accts = await asyncio.to_thread(
            client.accounts_get, AccountsGetRequest(access_token=access_token)
        )
    except Exception as e:
        logger.warning(f"Plaid sync failed: {e}")
        return 0

    by_account = {a["account_id"]: a for a in accts["accounts"]}
    liabilities = liab["liabilities"]
    imported = 0

    # Save depository accounts (Checking & Savings) for 2-way internal transfer cross-matching
    for acct_id, acct in by_account.items():
        if acct.get("type") == "depository":
            await db.execute(
                """insert into connected_accounts
                     (user_id, plaid_account_id, plaid_item_id, name, official_name, mask, subtype, balance)
                   values ($1, $2, $3, $4, $5, $6, $7, $8)
                   on conflict (user_id, plaid_account_id) do update set
                     plaid_item_id = excluded.plaid_item_id, name = excluded.name,
                     official_name = excluded.official_name, mask = excluded.mask,
                     subtype = excluded.subtype, balance = excluded.balance, updated_at = now()""",
                user["user_id"], acct_id, item["item_id"], acct.get("name") or "Checking Account",
                acct.get("official_name"), acct.get("mask"), str(acct.get("subtype") or "checking"),
                float(acct.get("balances", {}).get("current") or acct.get("balances", {}).get("available") or 0))

    async def _upsert(debt_doc):
        """Insert or refresh the debt for one bank account and remember its id."""
        nonlocal imported
        row = await db.fetchrow(
            """insert into debts (user_id, name, type, balance, apr, min_payment, due_date,
                                  plaid_account_id, plaid_item_id)
               values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
               on conflict (user_id, plaid_account_id) do update set
                 name = excluded.name, type = excluded.type, balance = excluded.balance,
                 apr = excluded.apr, min_payment = excluded.min_payment,
                 due_date = excluded.due_date, plaid_item_id = excluded.plaid_item_id
               returning id""",
            user["user_id"], debt_doc["name"], debt_doc["type"], debt_doc["balance"], debt_doc["apr"],
            debt_doc["min_payment"], as_date(debt_doc["due_date"]), debt_doc["plaid_account_id"],
            debt_doc["plaid_item_id"])
        debt_doc["debt_id"] = row["id"]
        imported += 1

    # Credit cards
    for c in liabilities.get("credit", []) or []:
        acct = by_account.get(c["account_id"])
        if not acct:
            continue
        balance = float(acct["balances"].get("current") or 0)
        if balance <= 0:
            continue
        min_pay = c.get("minimum_payment_amount") or c.get("last_payment_amount") or 25
        apr_list = c.get("aprs") or []
        apr = next((float(a.get("apr_percentage") or 0) for a in apr_list if a.get("apr_percentage")), 19.99)
        due = c.get("next_payment_due_date")
        debt_doc = {
            "user_id": user["user_id"],
            "name": acct.get("name") or acct.get("official_name") or "Credit Card",
            "type": "credit_card",
            "balance": balance,
            "apr": apr,
            "min_payment": float(min_pay),
            "due_date": str(due) if due else None,
            "plaid_account_id": c["account_id"],
            "plaid_item_id": item["item_id"],
        }
        await _upsert(debt_doc)

        # Automated payment detection from liability last payment
        last_pmt_date = c.get("last_payment_date")
        if last_pmt_date:
            try:
                p_dt = datetime.fromisoformat(str(last_pmt_date)).date()
                pmt_amount = float(c.get("last_payment_amount") or min_pay)
                # Find connected checking account for 2-way internal transfer pairing
                chk = await db.fetchrow(
                    "select name from connected_accounts where user_id = $1 and subtype = 'checking' limit 1",
                    user["user_id"])
                source_chk_name = chk["name"] if chk else "Linked Checking Account"
                await log_payment(user["user_id"], debt_doc["debt_id"], p_dt, pmt_amount, "plaid_internal_transfer",
                                  f"Payment Reconciled: from {source_chk_name} to {debt_doc['name']}",
                                  source_chk_name)
            except Exception:
                pass

    # Student loans
    for s in liabilities.get("student", []) or []:
        acct = by_account.get(s["account_id"])
        if not acct:
            continue
        balance = float(acct["balances"].get("current") or 0)
        if balance <= 0:
            continue
        due = s.get("next_payment_due_date")
        min_pay = float(s.get("minimum_payment_amount") or 50)
        debt_doc = {
            "user_id": user["user_id"],
            "name": acct.get("name") or "Student Loan",
            "type": "student_loan",
            "balance": balance,
            "apr": float(s.get("interest_rate_percentage") or 5.0),
            "min_payment": min_pay,
            "due_date": str(due) if due else None,
            "plaid_account_id": s["account_id"],
            "plaid_item_id": item["item_id"],
        }
        await _upsert(debt_doc)

        last_pmt_date = s.get("last_payment_date")
        if last_pmt_date:
            try:
                p_dt = datetime.fromisoformat(str(last_pmt_date)).date()
                await log_payment(user["user_id"], debt_doc["debt_id"], p_dt,
                                  float(s.get("last_payment_amount") or min_pay), "plaid_liability",
                                  f"{debt_doc['name']} Loan Payment")
            except Exception:
                pass

    # Mortgages
    for m in liabilities.get("mortgage", []) or []:
        acct = by_account.get(m["account_id"])
        if not acct:
            continue
        balance = float(acct["balances"].get("current") or 0)
        if balance <= 0:
            continue
        due = m.get("next_payment_due_date")
        min_pay = float(m.get("next_monthly_payment") or 1500)
        debt_doc = {
            "user_id": user["user_id"],
            "name": acct.get("name") or "Mortgage",
            "type": "mortgage",
            "balance": balance,
            "apr": float(m.get("interest_rate", {}).get("percentage") or 6.0),
            "min_payment": min_pay,
            "due_date": str(due) if due else None,
            "plaid_account_id": m["account_id"],
            "plaid_item_id": item["item_id"],
        }
        await _upsert(debt_doc)

        last_pmt_date = m.get("last_payment_date")
        if last_pmt_date:
            try:
                p_dt = datetime.fromisoformat(str(last_pmt_date)).date()
                await log_payment(user["user_id"], debt_doc["debt_id"], p_dt,
                                  float(m.get("last_payment_amount") or min_pay), "plaid_liability",
                                  f"{debt_doc['name']} Escrow Payment")
            except Exception:
                pass

    # Pull checking account transactions via Plaid transactions_sync for 2-way cross-account matching
    try:
        sync_req = TransactionsSyncRequest(
            access_token=access_token,
            count=100,
        )
        tx_resp = await asyncio.to_thread(client.transactions_sync, sync_req)
        tx_dict = tx_resp.to_dict() if hasattr(tx_resp, "to_dict") else tx_resp
        added_txns = tx_dict.get("added") or []
        next_cursor = tx_dict.get("next_cursor")

        if next_cursor:
            await db.execute("update plaid_items set transactions_cursor = $3 where user_id = $1 and item_id = $2",
                             user["user_id"], item["item_id"], next_cursor)

        user_debts = await db.user_debts(user["user_id"])

        for tx in added_txns:
            tx_amount = float(tx.get("amount") or 0)
            tx_name = str(tx.get("name") or "")
            tx_categories = tx.get("category") or []
            tx_pfc = str(tx.get("personal_finance_category", {}).get("primary", "") if isinstance(tx.get("personal_finance_category"), dict) else getattr(tx.get("personal_finance_category"), "primary", "") or "")

            is_transfer = (
                "Transfer" in tx_categories
                or "Credit Card Payment" in tx_categories
                or "Payment" in tx_categories
                or "LOAN_PAYMENTS" in tx_pfc
                or "credit card" in tx_name.lower()
                or "autopay" in tx_name.lower()
                or "epay" in tx_name.lower()
                or "payment thank you" in tx_name.lower()
            )

            matched_debt = None
            if is_transfer:
                for d in user_debts:
                    d_name_words = [w.lower() for w in d["name"].split() if len(w) > 3]
                    if any(w in tx_name.lower() for w in d_name_words):
                        matched_debt = d
                        break

            is_internal_debt_transfer = bool(is_transfer and (matched_debt or "credit card" in tx_name.lower()))
            is_spending = not is_internal_debt_transfer and tx_amount > 0

            await db.execute(
                """insert into transactions
                     (user_id, transaction_id, account_id, account_name, amount, date, name, merchant_name,
                      category, is_spending, is_internal_transfer, matched_debt_id, matched_debt_name)
                   values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
                   on conflict (user_id, transaction_id) do update set
                     amount = excluded.amount, date = excluded.date, name = excluded.name,
                     is_spending = excluded.is_spending, is_internal_transfer = excluded.is_internal_transfer,
                     matched_debt_id = excluded.matched_debt_id, matched_debt_name = excluded.matched_debt_name""",
                user["user_id"], tx["transaction_id"], tx["account_id"],
                by_account.get(tx["account_id"], {}).get("name", "Checking Account"), tx_amount,
                as_date(tx.get("date")), tx_name, tx.get("merchant_name"),
                tx_categories[0] if tx_categories else "Other", is_spending, is_internal_debt_transfer,
                matched_debt["debt_id"] if matched_debt else None,
                matched_debt["name"] if matched_debt else None)

            if is_internal_debt_transfer and matched_debt and tx_amount > 0:
                try:
                    tx_dt = datetime.fromisoformat(str(tx.get("date"))).date()
                    chk_name = by_account.get(tx["account_id"], {}).get("name", "Checking")
                    await log_payment(user["user_id"], matched_debt["debt_id"], tx_dt, tx_amount,
                                      "plaid_internal_transfer",
                                      f"Payment Reconciled: {chk_name} ➔ {matched_debt['name']}", chk_name)
                except Exception:
                    pass
    except Exception as e:
        logger.info(f"Plaid transactions sync (depository) skipped: {e}")

    await db.execute(
        "update plaid_items set last_sync_at = now(), imported_count = $3 where user_id = $1 and item_id = $2",
        user["user_id"], item["item_id"], imported)
    return imported
