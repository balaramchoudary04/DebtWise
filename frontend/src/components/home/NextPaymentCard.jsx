import { useState } from "react";
import { Link } from "react-router-dom";
import { fmtMoneyDecimal } from "../../lib/api";

export default function NextPaymentCard({ next, extra, markPaid }) {
  const [saving, setSaving] = useState(false);
  const box = "flex flex-col gap-2.5 rounded-2xl border border-[#35498C] bg-[#17234A] p-6 text-white";

  if (!next) {
    return (
      <section aria-label="Next payment" className={box} data-testid="home-next-payment">
        <p className="font-medium text-[#B7C4EE]">Next payment</p>
        <p>Nothing left to mark for this month or next.</p>
      </section>
    );
  }

  // Extra money goes to the highest-APR debt first.
  const added = next.is_priority ? extra : 0;
  const [y, m, d] = next.due_date.split("-").map(Number);
  const due = new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const overdue = next.status === "overdue";

  const onClick = async () => {
    setSaving(true);
    await markPaid(next);
    setSaving(false);
  };

  return (
    <section aria-label="Next payment" className={box} data-testid="home-next-payment">
      <p className="font-medium text-[#B7C4EE]">
        Next payment · {overdue ? <span className="text-[#F0A04B]">was due {due}</span> : `due ${due}`}
      </p>
      <p className="font-display text-4xl font-semibold leading-tight">{fmtMoneyDecimal(next.min_payment + added)}</p>
      <p>
        {next.name}: {fmtMoneyDecimal(next.min_payment)} minimum{added > 0 && ` plus $${added} extra`}.
      </p>
      <button
        type="button"
        disabled={saving}
        onClick={onClick}
        className="h-11 rounded-[10px] bg-white font-semibold text-[#0B1020] disabled:opacity-60"
        data-testid="home-mark-paid"
      >
        {saving ? "Saving…" : "Mark as paid"}
      </button>
      <p className="text-xs text-[#B7C4EE]">
        Records the minimum for this month. Update your balance on <Link to="/debts" className="underline">Debts</Link>.
      </p>
    </section>
  );
}
