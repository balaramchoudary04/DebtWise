import hashlib
import hmac
import json
import time
from datetime import date

CARD = {"name": "Visa", "type": "credit_card", "balance": 2000, "apr": 24.5,
        "min_payment": 60, "due_date": "2026-03-31"}


def add(client, user, **changes):
    return client.post("/api/debts", json={**CARD, **changes}, headers=user["headers"])


def test_requires_a_valid_token(client, make_user):
    assert client.get("/api/debts").status_code == 401
    for bad in (make_user(secret="x" * 40), make_user(expires_in=-10)):
        assert client.get("/api/debts", headers=bad["headers"]).status_code == 401


def test_profile(client, make_user):
    user = make_user()
    me = client.get("/api/auth/me", headers=user["headers"]).json()
    assert me["user_id"] == user["id"] and me["premium_until"] is None
    updated = client.put("/api/profile", json={"phone": "+1 (555) 222-3333", "name": "Sam"},
                         headers=user["headers"]).json()
    assert updated["phone"] == "+15552223333" and updated["name"] == "Sam"
    layout = [{"id": "a", "visible": True}]
    client.put("/api/user/dashboard-layout", json={"layout": layout}, headers=user["headers"])
    assert client.get("/api/user/dashboard-layout", headers=user["headers"]).json()["layout"] == layout


def test_debts_are_private_and_validated(client, make_user):
    owner, other = make_user(), make_user()
    debt = add(client, owner).json()
    assert debt["balance"] == 2000 and debt["due_date"] == "2026-03-31"
    assert add(client, owner, due_date="2026-02-31").status_code == 422
    url = f"/api/debts/{debt['debt_id']}"
    assert client.put(url, json=CARD, headers=other["headers"]).status_code == 404
    assert client.delete(url, headers=other["headers"]).status_code == 404
    paid = {"debt_id": debt["debt_id"], "year": 2026, "month": 3, "is_paid": True}
    assert client.post("/api/calendar/toggle-paid", json=paid, headers=other["headers"]).status_code == 404
    assert client.get("/api/debts", headers=other["headers"]).json() == []
    assert client.delete(url, headers=owner["headers"]).status_code == 200


def test_free_plan_limit(client, make_user):
    user = make_user()
    assert [add(client, user).status_code for _ in range(4)] == [200, 200, 200, 402]


def test_strategies_calendar_history_reminders(client, make_user):
    user = make_user()
    h = user["headers"]
    first = add(client, user).json()
    add(client, user, name="Loan", type="car_loan", balance=8000, apr=6, min_payment=200)

    plain = client.post("/api/strategies/calculate", json={"strategy": "custom"}, headers=h).json()
    boosted = client.post("/api/strategies/calculate", headers=h,
                          json={"strategy": "custom", "per_debt_extra": {first["debt_id"]: 100}}).json()
    assert boosted["months"] < plain["months"]
    assert len(client.post("/api/strategies/compare?extra_payment=50", headers=h).json()["strategies"]) == 3

    today = date.today()
    paid = {"debt_id": first["debt_id"], "year": today.year, "month": today.month, "is_paid": True}
    assert client.post("/api/calendar/toggle-paid", json=paid, headers=h).status_code == 200
    month = client.get("/api/calendar/month", headers=h).json()
    assert month["paid_count"] == 1 and month["total_paid"] == 60
    assert client.get("/api/calendar/month?month=13", headers=h).status_code == 422
    history = client.get("/api/debts/history", headers=h).json()
    assert history["total_paid_down"] == 60 and len(history["history"]) == 6
    steps = client.get("/api/strategies/monthly-instructions?extra_payment=100", headers=h).json()
    assert steps["total_budget"] == 360

    assert client.post(f"/api/debts/{first['debt_id']}/due-day", json={"due_day": 5}, headers=h).status_code == 200
    days = {r["debt_id"]: r["due_date"][-2:] for r in client.get("/api/reminders/upcoming", headers=h).json()}
    assert days[first["debt_id"]] == "05"
    assert client.post("/api/reminders/test", headers=h).json()["actions"]["email"]["sent"] is False


def test_reminder_job_runs_once(client, make_user, database):
    user = make_user()
    add(client, user, due_date=date.today().isoformat())
    from app.services.notify import run_reminder_job
    client.portal.call(run_reminder_job)
    client.portal.call(run_reminder_job)
    count = database.psql(f"select count(*) from reminder_log where user_id = '{user['id']}';")
    assert count.split()[2] == "1"


def test_budget_and_transactions(client, make_user):
    h = make_user()["headers"]
    assert client.get("/api/transactions", headers=h).json() == []
    tx = {"transaction_id": "tx-123", "name": "Cafe", "amount": 4.5, "date": "2026-12-01"}
    assert client.post("/api/transactions", json=tx, headers=h).status_code == 200
    assert client.post("/api/transactions", json=tx, headers=h).status_code == 409
    assert client.put("/api/transactions/tx-123/category", json={"category": "Dining"}, headers=h).status_code == 200
    assert client.get("/api/transactions/spending-summary", headers=h).json()["total_true_spending"] == 4.5
    client.delete("/api/transactions/tx-123", headers=h)
    assert client.get("/api/transactions", headers=h).json() == []

    assert client.get("/api/user/budget-planner", headers=h).json()["categories"]
    client.put("/api/user/budget-planner", json={"monthly_income": 6000}, headers=h)
    assert client.get("/api/user/budget-planner", headers=h).json()["monthly_income"] == 6000
    assert client.post("/api/user/budget-planner/auto-build", headers=h).status_code == 400
    client.post("/api/transactions", headers=h, json={"name": "Dinner", "amount": 200})
    built = client.post("/api/user/budget-planner/auto-build", headers=h).json()
    dining = next(c for c in built["categories"] if c["id"] == "dining")
    assert dining["budget"] == 180 and built["target_surplus"] == 6000 - 180

    # a limit set on a category with no spending yet is kept
    rent = [{"id": "housing", "name": "Housing", "budget": 1500}, {"id": "dining", "name": "Food & Dining", "budget": 0}]
    client.put("/api/user/budget-planner", headers=h, json={"monthly_income": 6000, "categories": rent})
    built = client.post("/api/user/budget-planner/auto-build", headers=h).json()
    assert [c["budget"] for c in built["categories"]] == [1500, 180]


def test_new_account_starts_empty(client, make_user):
    h = make_user()["headers"]
    budget = client.get("/api/user/budget-planner", headers=h).json()
    assert budget["monthly_income"] == 0 and budget["debt_minimums"] == 0
    assert all(c["spent"] == 0 and c["budget"] == 0 for c in budget["categories"])
    assert client.get("/api/debts/history", headers=h).json()["total_paid_down"] == 0


def test_stripe_webhook_needs_a_signature(client, make_user, database):
    user = make_user()
    h = user["headers"]
    client.get("/api/auth/me", headers=h)
    database.psql(f"""insert into payment_transactions (session_id, user_id, package_id, amount, currency, days)
                      values ('cs_{user['id']}', '{user['id']}', 'monthly', 5, 'usd', 30);""")
    body = json.dumps({"type": "checkout.session.completed",
                       "data": {"object": {"id": f"cs_{user['id']}", "payment_status": "paid"}}})

    forged = client.post("/api/webhook/stripe", content=body, headers={"Stripe-Signature": "t=1,v1=nope"})
    assert forged.status_code == 400
    assert client.get("/api/subscription/me", headers=h).json()["premium"] is False

    stamp = int(time.time())
    signature = hmac.new(b"whsec_test", f"{stamp}.{body}".encode(), hashlib.sha256).hexdigest()
    real = {"Stripe-Signature": f"t={stamp},v1={signature}"}
    assert client.post("/api/webhook/stripe", content=body, headers=real).status_code == 200
    first = client.get("/api/subscription/me", headers=h).json()
    client.post("/api/webhook/stripe", content=body, headers=real)
    assert first["premium"] and client.get("/api/subscription/me", headers=h).json() == first


def test_public_keys_can_read_nothing(client, database):
    import asyncpg

    async def attempt():
        conn = await asyncpg.connect(database.get_uri())
        try:
            await conn.execute("set role authenticated")
            await conn.fetch("select * from plaid_items")
        finally:
            await conn.close()

    try:
        client.portal.call(attempt)
    except asyncpg.InsufficientPrivilegeError:
        return
    raise AssertionError("authenticated role could read bank tokens")
