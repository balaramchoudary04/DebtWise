import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI
from starlette.middleware.cors import CORSMiddleware

from . import config, db
from .routers import (budget, calendar, debts, plaid, profile, reminders, strategies,
                      subscription, transactions)
from .services.notify import reminder_loop

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s - %(message)s")


@asynccontextmanager
async def lifespan(app: FastAPI):
    if not (config.SUPABASE_URL or config.SUPABASE_JWT_SECRET):
        raise RuntimeError("SUPABASE_URL is not set (see backend/.env.example)")
    await db.connect()
    task = asyncio.create_task(reminder_loop())
    yield
    task.cancel()
    await db.disconnect()


app = FastAPI(title="DebtWise API", lifespan=lifespan)

api = APIRouter(prefix="/api")
for module in (profile, debts, strategies, calendar, reminders, budget, subscription,
               plaid, transactions):
    api.include_router(module.router)


@api.get("/")
async def root():
    return {"app": "DebtWise", "ok": True}


app.include_router(api)
app.add_middleware(CORSMiddleware, allow_origins=[config.FRONTEND_URL],
                   allow_methods=["*"], allow_headers=["*"])
