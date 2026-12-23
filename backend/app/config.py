import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

DATABASE_URL = os.environ.get("DATABASE_URL", "")
SUPABASE_URL = os.environ.get("SUPABASE_URL", "").rstrip("/")
# Only for projects still on the legacy shared JWT secret.
SUPABASE_JWT_SECRET = os.environ.get("SUPABASE_JWT_SECRET", "")
FRONTEND_URL = os.environ.get("FRONTEND_URL", "http://localhost:3000").rstrip("/")

FREE_DEBT_LIMIT = 3
SUBSCRIPTION_PACKAGES = {
    "monthly": {"amount": 5.00, "currency": "usd", "days": 30, "label": "Monthly", "interval": "month"},
    "annual": {"amount": 50.00, "currency": "usd", "days": 365, "label": "Annual", "interval": "year"},
}
