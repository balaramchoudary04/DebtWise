"""Runs the API against a throwaway local Postgres with a stand-in for Supabase's auth schema."""
import os
import sys
import tempfile
import time
import uuid
from pathlib import Path

import pgserver
import pytest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "backend"))

SECRET = "test-secret-that-is-at-least-32-bytes-long"
server = pgserver.get_server(tempfile.mkdtemp(prefix="dw-"), cleanup_mode="delete")
server.psql("""
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
grant usage on schema public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
""")
for migration in sorted((ROOT / "supabase" / "migrations").glob("*.sql")):
    server.psql(migration.read_text())

os.environ.update(DATABASE_URL=server.get_uri(), SUPABASE_URL="", SUPABASE_JWT_SECRET=SECRET,
                  FRONTEND_URL="http://localhost:3000", STRIPE_WEBHOOK_SECRET="whsec_test",
                  STRIPE_API_KEY="", RESEND_API_KEY="", PLAID_CLIENT_ID="")

import jwt  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def database():
    return server


@pytest.fixture
def make_user():
    def make(secret=SECRET, expires_in=3600):
        user_id = str(uuid.uuid4())
        email = f"{user_id[:8]}@example.com"
        server.psql(f"insert into auth.users (id, email) values ('{user_id}', '{email}');")
        token = jwt.encode({"sub": user_id, "email": email, "aud": "authenticated",
                            "exp": int(time.time()) + expires_in}, secret, algorithm="HS256")
        return {"id": user_id, "headers": {"Authorization": f"Bearer {token}"}}

    return make
