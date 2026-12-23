from datetime import date
from typing import Optional


def due_day_of(debt: dict) -> Optional[int]:
    """Day of the month a debt is due: an explicit override wins over due_date."""
    if debt.get("due_day"):
        return int(debt["due_day"])
    if debt.get("due_date"):
        return date.fromisoformat(debt["due_date"]).day
    return None
