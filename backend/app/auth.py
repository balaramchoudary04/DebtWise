"""Verifies Supabase access tokens and loads the matching profile."""
import asyncio
from datetime import datetime, timezone

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from . import config, db

_bearer = HTTPBearer(auto_error=False)
_jwks = None


def _decode(token: str) -> dict:
    global _jwks
    options = {"require": ["exp", "sub", "aud"]}
    if config.SUPABASE_JWT_SECRET:
        key, algorithms = config.SUPABASE_JWT_SECRET, ["HS256"]
    else:
        if _jwks is None:
            _jwks = jwt.PyJWKClient(f"{config.SUPABASE_URL}/auth/v1/.well-known/jwks.json")
        key, algorithms = _jwks.get_signing_key_from_jwt(token).key, ["ES256", "RS256"]
    issuer = f"{config.SUPABASE_URL}/auth/v1" if config.SUPABASE_URL else None
    return jwt.decode(token, key, algorithms=algorithms, audience="authenticated",
                      issuer=issuer, options=options)


def is_premium(user: dict) -> bool:
    until = user.get("premium_until")
    return bool(until) and datetime.fromisoformat(until) > datetime.now(timezone.utc)


async def load_user(claims: dict) -> dict:
    user_id = claims["sub"]
    meta = claims.get("user_metadata") or {}
    email = claims.get("email") or ""
    profile = await db.fetchrow("select * from profiles where id = $1", user_id)
    if profile is None:  # account created before the signup trigger existed
        name = (meta.get("name") or meta.get("full_name") or email.split("@")[0])[:80]
        await db.execute("insert into profiles (id, name) values ($1, $2) on conflict (id) do nothing",
                         user_id, name)
        profile = await db.fetchrow("select * from profiles where id = $1", user_id)
    provider = (claims.get("app_metadata") or {}).get("provider") or "email"
    return {
        "user_id": user_id,
        "email": email,
        "name": profile["name"] or email.split("@")[0],
        "picture": meta.get("avatar_url") or meta.get("picture"),
        "auth_provider": provider,
        "role": profile["role"],
        "premium_until": profile["premium_until"],
        "plan": profile["plan"],
        "phone": profile["phone"],
        "notify_email": profile["notify_email"],
        "notify_sms": profile["notify_sms"],
    }


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(_bearer),
) -> dict:
    if credentials is None:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        # to_thread: fetching the signing keys is a blocking HTTP call
        claims = await asyncio.to_thread(_decode, credentials.credentials)
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return await load_user(claims)
