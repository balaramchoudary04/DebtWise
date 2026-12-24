import {
  ArrowDown,
  ArrowUp,
  Calculator,
  CreditCard,
  Edit2,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";

export default function SummaryCards({ budget, budgetPct, budgetRemaining, livingTxns, totalBudget, totalSpent }) {
  const {
    budgetIncome,
    budgetMode,
    budgetPayFrequency,
    handleOpenBudgetEditor,
    handleOpenIncomeModal,
    sbSpendDrawer,
    toggleSbSpendDrawer,
  } = budget;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* 1. Income Made This Month */}
      <div
        onClick={handleOpenIncomeModal}
        className="p-5 rounded-2xl bg-slate-900/70 border border-white/5 hover:border-emerald-500/40 hover:bg-slate-900/90 transition cursor-pointer relative group shadow-lg"
        title="Click card to open and edit monthly take-home income"
      >
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <div className="flex items-center gap-1.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <ArrowDown className="w-4 h-4" />
            </div>
            <span className="text-[11px] uppercase font-bold tracking-wider text-slate-300">Income Made This Month</span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenIncomeModal();
            }}
            className="text-slate-400 group-hover:text-emerald-400 p-1 rounded hover:bg-white/5 transition flex items-center gap-1 text-[11px]"
          >
            <Edit2 className="w-3 h-3" />
            <span className="font-semibold">Edit</span>
          </button>
        </div>

        <div>
          <span className="font-display text-3xl font-bold text-white font-mono">
            ${budgetIncome.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span className="text-xs text-slate-400 block mt-1">
            Take-home pay &amp; recurring direct deposits
          </span>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 group-hover:text-emerald-400/90 transition mt-3 pt-3 border-t border-white/5">
          <span className="flex items-center gap-1">
            <Edit2 className="w-3 h-3" /> Click card to adjust income
          </span>
          <span className="font-mono uppercase text-slate-400">{budgetPayFrequency}</span>
        </div>
      </div>

      {/* 2. Spent This Month (CLICK TO OPEN TRANSACTIONS ON DEMAND) */}
      <div
        onClick={() => toggleSbSpendDrawer("transactions")}
        className="p-5 rounded-2xl bg-slate-900/70 border border-white/5 hover:border-teal-500/40 hover:bg-slate-900/90 transition cursor-pointer relative group shadow-lg"
        title="Click card to open monthly transactions list on demand"
      >
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <div className="flex items-center gap-1.5">
            <div className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center">
              <ArrowUp className="w-4 h-4" />
            </div>
            <span className="text-[11px] uppercase font-bold tracking-wider text-slate-300">Spent This Month</span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleSbSpendDrawer("transactions");
            }}
            className="text-slate-400 group-hover:text-teal-400 p-1 rounded hover:bg-white/5 transition flex items-center gap-1 text-[11px]"
          >
            <span className="font-mono text-[10px] text-slate-400 mr-0.5">{livingTxns.length} txns</span>
            <span className="text-teal-400 font-semibold">
              {sbSpendDrawer === "transactions" ? "Close ▲" : "Open List ▼"}
            </span>
          </button>
        </div>

        <span className="font-display text-3xl font-bold text-teal-400 font-mono block">
          ${totalSpent.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
        <span className="text-xs text-slate-400 block mt-1">
          From the transactions you have recorded
        </span>

        <div className="flex items-center justify-between text-[11px] text-slate-500 group-hover:text-teal-400/90 transition mt-3 pt-3 border-t border-white/5">
          <span className="flex items-center gap-1">
            <CreditCard className="w-3 h-3" /> Click card to open transactions on demand
          </span>
        </div>
      </div>

      {/* 3. Assigned Monthly Budget */}
      <div
        onClick={handleOpenBudgetEditor}
        className="p-5 rounded-2xl bg-slate-900/70 border border-white/5 hover:border-teal-500/40 hover:bg-slate-900/90 transition cursor-pointer relative group shadow-lg"
        title="Click card to open and edit monthly budget limits"
      >
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <div className="flex items-center gap-1.5">
            <div className="w-7 h-7 rounded-lg bg-teal-500/10 text-teal-400 flex items-center justify-center">
              <Calculator className="w-4 h-4" />
            </div>
            <span className="text-[11px] uppercase font-bold tracking-wider text-slate-300">Assigned Monthly Budget</span>
          </div>
          <div className="flex items-center gap-1.5">
            {budgetMode === "auto_debt" ? (
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-300 flex items-center gap-0.5">
                <Sparkles className="w-2.5 h-2.5" /> Debt-Optimized
              </span>
            ) : (
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-slate-300">Custom</span>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenBudgetEditor();
              }}
              className="text-slate-400 group-hover:text-teal-300 p-1 rounded hover:bg-white/5 transition flex items-center gap-1 text-[11px]"
            >
              <Edit2 className="w-3 h-3" />
              <span className="font-semibold">Edit</span>
            </button>
          </div>
        </div>

        <div className="flex items-baseline justify-between">
          <span className="font-display text-3xl font-bold text-white font-mono">
            ${totalBudget.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span className={`text-xs font-mono font-semibold ${budgetRemaining >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
            {budgetRemaining >= 0 ? `$${budgetRemaining.toFixed(2)} left` : `$${Math.abs(budgetRemaining).toFixed(2)} over`}
          </span>
        </div>

        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden mt-3">
          <div
            style={{ width: `${Math.min(100, budgetPct)}%` }}
            className={`h-full transition-all duration-500 ${budgetPct > 100 ? "bg-rose-500" : budgetPct > 90 ? "bg-amber-500" : "bg-teal-500"}`}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 group-hover:text-teal-400/90 transition mt-3 pt-3 border-t border-white/5">
          <span className="flex items-center gap-1">
            <SlidersHorizontal className="w-3 h-3" /> Click card to edit monthly budget
          </span>
          <span className="font-mono text-teal-300 font-semibold">{budgetPct}% used</span>
        </div>
      </div>
    </div>
  );
}
