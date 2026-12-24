import { Check } from "lucide-react";
import { fmtMoney } from "../../lib/api";
import { card } from "./ui";

// Reached only through payments marked as paid, or a balance that is actually zero.
export default function Milestones({ debts, history }) {
  const { total_paid_down: paid, starting_balance: start } = history;
  const owed = debts.filter((d) => d.balance > 0);
  const toShare = (share) => `${fmtMoney(Math.max(start * share - paid, 0))} to go`;
  const items = [
    ["First payment", paid > 0, "Mark a payment as paid"],
    ["25% paid off", start > 0 && paid >= start * 0.25, toShare(0.25)],
    ["First debt cleared", owed.length < debts.length, owed.length ? `${fmtMoney(Math.min(...owed.map((d) => d.balance)))} to go` : ""],
    ["Halfway there", start > 0 && paid >= start * 0.5, toShare(0.5)],
  ];

  return (
    <section aria-label="Milestones" className={`${card} flex flex-col gap-3.5`} data-testid="home-milestones">
      <h2 className="font-display text-lg font-semibold">Milestones from payments you've made</h2>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {items.map(([title, done, todo]) => (
          <li key={title} className={`rounded-xl p-4 ${done ? "bg-[#17234A]" : "border border-dashed border-[#414D75]"}`}>
            <p className={`flex items-center gap-1.5 font-semibold ${done ? "text-[#A9C1FF]" : ""}`}>
              {done && <Check className="h-4 w-4" aria-hidden="true" />}
              {title}
            </p>
            <p className="text-[#9AA4BF]">{done ? "Reached" : todo}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
