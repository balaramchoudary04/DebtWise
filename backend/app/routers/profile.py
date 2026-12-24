from typing import List, Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from .. import db
from ..auth import get_current_user

router = APIRouter()


class ProfileUpdatePayload(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=80)
    phone: Optional[str] = Field(default=None, max_length=20)
    notify_email: Optional[bool] = None
    notify_sms: Optional[bool] = None


class DashboardLayoutPayload(BaseModel):
    layout: List[dict]


@router.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return user


@router.put("/profile")
async def update_profile(payload: ProfileUpdatePayload, user: dict = Depends(get_current_user)):
    updates = payload.model_dump(exclude_none=True)
    if "phone" in updates:  # keep only + and digits
        updates["phone"] = "".join(c for c in updates["phone"] if c == "+" or c.isdigit()) or None
    if updates:
        # column names come from the model above, never from the request
        sets = ", ".join(f"{column} = ${i}" for i, column in enumerate(updates, start=2))
        await db.execute(f"update profiles set {sets} where id = $1", user["user_id"], *updates.values())
    return {**user, **updates}


@router.get("/user/dashboard-layout")
async def get_dashboard_layout(user: dict = Depends(get_current_user)):
    row = await db.fetchrow("select dashboard_layout from profiles where id = $1", user["user_id"])
    return {"layout": row["dashboard_layout"]}


@router.put("/user/dashboard-layout")
async def update_dashboard_layout(payload: DashboardLayoutPayload, user: dict = Depends(get_current_user)):
    await db.execute("update profiles set dashboard_layout = $2 where id = $1", user["user_id"], payload.layout)
    return {"success": True, "layout": payload.layout}
