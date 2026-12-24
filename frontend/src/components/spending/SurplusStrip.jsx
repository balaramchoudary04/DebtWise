import { TrendingUp } from "lucide-react";

export default function SurplusStrip({ budget, debtMinimums, navigate, safeDebtPayoffSurplus, totalSpent }) {
  const {
    budgetIncome,
  } = budget;

  return (
    <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900/80 to-slate-900 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
          <TrendingUp className="w-4 h-4" />
        </div>
        <div>
          <span className="text-white font-semibold block text-sm">
            Safe Extra Payoff Surplus: <strong className="text-emerald-400 font-mono">+${safeDebtPayoffSurplus.toFixed(2)}/mo</strong>
          </span>
          <span className="text-slate-400 text-xs">
            Net take-home income (${budgetIncome.toLocaleString()}) minus actual spending (${totalSpent.toFixed(2)}) minus debt minimums (${debtMinimums.toFixed(2)}).
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={() => navigate("/strategies")}
        className="px-3.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-xs font-semibold shrink-0 self-start sm:self-auto transition"
      >
        Apply to Debt Payoff Plan &rarr;
      </button>
    </div>
  );
}
