"""Reminder message bodies."""
from html import escape


def _reminder_html(name: str, debt_name: str, amount: float, due_iso: str, days: int) -> str:
    name, debt_name = escape(name), escape(debt_name)
    when = "due today" if days == 0 else f"due in {days} day{'s' if days != 1 else ''}"
    return f"""<!doctype html>
<html><body style="font-family:Arial,sans-serif;background:#020617;color:#f8fafc;padding:24px;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#0f172a;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:32px;">
    <tr><td>
      <h1 style="font-size:22px;margin:0 0 8px 0;font-weight:500;letter-spacing:-0.02em;">Payment reminder</h1>
      <p style="color:#94a3b8;margin:0 0 24px 0;font-size:14px;">Hi {name}, your payment is {when}.</p>
      <table width="100%" style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:16px;">
        <tr><td style="padding:6px 0;color:#94a3b8;font-size:12px;text-transform:uppercase;letter-spacing:0.15em;">Debt</td><td style="padding:6px 0;text-align:right;color:#f8fafc;">{debt_name}</td></tr>
        <tr><td style="padding:6px 0;color:#94a3b8;font-size:12px;text-transform:uppercase;letter-spacing:0.15em;">Amount due</td><td style="padding:6px 0;text-align:right;color:#f8fafc;font-weight:600;">${amount:,.2f}</td></tr>
        <tr><td style="padding:6px 0;color:#94a3b8;font-size:12px;text-transform:uppercase;letter-spacing:0.15em;">Due date</td><td style="padding:6px 0;text-align:right;color:#f8fafc;">{due_iso}</td></tr>
      </table>
      <p style="color:#64748b;margin:24px 0 0;font-size:12px;">— DebtWise. You can manage reminders in your account settings.</p>
    </td></tr>
  </table>
</body></html>"""


def _reminder_sms(debt_name: str, amount: float, days: int) -> str:
    when = "today" if days == 0 else f"in {days}d"
    return f"DebtWise: {debt_name} payment of ${amount:,.0f} is due {when}. Reply STOP to opt out."
