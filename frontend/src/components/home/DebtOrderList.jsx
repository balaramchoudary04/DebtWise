import { Link } from "react-router-dom";
import { fmtMoney } from "../../lib/api";
import { card, monthLabel } from "./ui";

export default function DebtOrderList({ debts, plan, paidSoFar }) {
  const payoff = Object.fromEntries(plan.per_debt.map((d) => [d.debt_id, d.payoff_month]));
  // Same order the server pays them in: highest APR first, then largest balance. Cleared debts go last.
  const ordered = [...debts].sort((a, b) => (b.balance > 0) - (a.balance > 0) || b.apr - a.apr || b.balance - a.balance);

  return (
    <section aria-label="Debts in payoff order" className={`${card} flex min-w-0 flex-col`} data-testid="home-debts">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">Pay off in this order</h2>
        <Link to="/debts" className="text-sm text-[#8FB0FF] hover:underline">Manage debts</Link>
      </div>
      <p className="pb-3 pt-1 text-[#9AA4BF]">
        Highest interest first.{paidSoFar > 0 && ` ${fmtMoney(paidSoFar)} in payments marked so far.`}
      </p>
      {ordered.map((d, i) => (
        <div key={d.debt_id} className="flex items-center gap-3.5 border-t border-[#222B45] py-4">
          <div className={`flex h-8 w-8 flex-none items-center justify-center rounded-full font-semibold ${i ? "bg-[#1C2543]" : "bg-[#2F5FE8] text-white"}`}>
            {i + 1}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{d.name}</p>
            <p className="text-[13px] text-[#9AA4BF]">{d.apr}% APR · {fmtMoney(d.min_payment)} minimum</p>
          </div>
          <div className="text-right">
            <p className="font-semibold tabular-nums">{fmtMoney(d.balance)}</p>
            <p className="text-[13px] text-[#9AA4BF]">
              {d.balance <= 0 ? "Cleared" : payoff[d.debt_id] ? `Paid off ${monthLabel(payoff[d.debt_id])}` : "Not paid off"}
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}
