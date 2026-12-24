"""Postgres (Supabase) access."""
import json
from datetime import date, datetime
from uuid import UUID

import asyncpg

from . import config

_pool = None

DEBT_COLUMNS = (
    "id as debt_id, user_id, name, type, balance, apr, min_payment, due_date, due_day, "
    "plaid_account_id, plaid_item_id, created_at"
)


async def _init_connection(conn):
    await conn.set_type_codec("numeric", encoder=str, decoder=float, schema="pg_catalog", format="text")
    await conn.set_type_codec("jsonb", encoder=json.dumps, decoder=json.loads, schema="pg_catalog")


async def connect():
    global _pool
    if not config.DATABASE_URL:
        raise RuntimeError("DATABASE_URL is not set (see backend/.env.example)")
    # statement_cache_size=0 keeps Supabase's transaction pooler happy.
    # Supabase's session pooler allows 15 clients in total, so keep the pool small,
    # drop idle connections, and fail instead of hanging on a dead one.
    _pool = await asyncpg.create_pool(
        config.DATABASE_URL, init=_init_connection, statement_cache_size=0,
        min_size=1, max_size=5, max_inactive_connection_lifetime=60,
        timeout=10, command_timeout=30,
    )


async def disconnect():
    if _pool:
        await _pool.close()


def pool():
    return _pool


def _plain(value):
    if isinstance(value, UUID):
        return str(value)
    if isinstance(value, (date, datetime)):
        return value.isoformat()
    return value


def to_dict(row):
    return None if row is None else {k: _plain(v) for k, v in row.items()}


async def fetch(sql, *args):
    return [to_dict(r) for r in await _pool.fetch(sql, *args)]


async def fetchrow(sql, *args):
    return to_dict(await _pool.fetchrow(sql, *args))


async def execute(sql, *args):
    return await _pool.execute(sql, *args)


async def user_debts(user_id):
    return await fetch(f"select {DEBT_COLUMNS} from debts where user_id = $1 order by created_at", user_id)
