import { Link } from "react-router-dom";
import { fmtMoney } from "../../lib/api";
import { sumAmounts, thisMonthSpending } from "../../lib/budget";
import { card } from "./ui";

export default function MonthCard({ income, transactions, totalMin }) {
  const spent = sumAmounts(thisMonthSpending(transactions));
  const left = income - spent - totalMin;
  const rows = [
    ["Spent", spent, "#F0A04B"],
    ["Debt minimums", totalMin, "#8FB0FF"],
  ];

  return (
    <section aria-label="This month's money" className={`${card} flex flex-col gap-3`} data-testid="home-month">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">This month</h2>
        <Link to="/spending" className="text-sm text-[#8FB0FF] hover:underline">Budget</Link>
      </div>
      {income > 0 && (
        <div aria-hidden="true" className="flex h-3 gap-0.5 overflow-hidden rounded-md bg-[#1C2543]">
          {[...rows, ["Left", Math.max(left, 0), "#4ADE9A"]].map(([label, value, color]) => (
            <div key={label} style={{ flexGrow: value, flexBasis: 0, background: color }} />
          ))}
        </div>
      )}
      {rows.map(([label, value, color]) => (
        <div key={label} className="flex justify-between gap-3">
          <span className="flex items-center gap-2"><span className="h-2.5 w-2.5" style={{ background: color }} />{label}</span>
          <span className="tabular-nums">{fmtMoney(value)}</span>
        </div>
      ))}
      {income > 0 ? (
        <div className="flex justify-between gap-3 font-semibold">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 bg-[#4ADE9A]" />
            {left >= 0 ? `Left of ${fmtMoney(income)}` : `Over ${fmtMoney(income)} by`}
          </span>
          <span className={`tabular-nums ${left < 0 ? "text-[#F0A04B]" : ""}`}>{fmtMoney(Math.abs(left))}</span>
        </div>
      ) : (
        <p className="text-[#9AA4BF]">
          <Link to="/spending" className="text-[#8FB0FF] underline">Add your income</Link> to see what's left over.
        </p>
      )}
    </section>
  );
}
