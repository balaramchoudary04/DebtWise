import {
  ArrowDown,
  ArrowUp,
  Calculator,
  CreditCard,
  Edit2,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";

export default function SpendingSummaryCards({ budget, budgetPct, budgetRemaining, livingTxns, totalBudget, totalSpent }) {
  const {
    budgetIncome,
    budgetMode,
    budgetPayFrequency,
    dashSpendDrawer,
    handleOpenBudgetEditor,
    handleOpenIncomeModal,
    toggleDashSpendDrawer,
  } = budget;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      {/* 1. Income Made This Month */}
      <div
        onClick={handleOpenIncomeModal}
        className="p-4 rounded-xl bg-slate-900/70 border border-white/5 hover:border-emerald-500/40 hover:bg-slate-900/90 transition cursor-pointer relative group"
        title="Click card to open and edit monthly take-home income"
      >
        <div className="flex items-center justify-between text-slate-400 mb-1.5">
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-md bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <ArrowDown className="w-3.5 h-3.5" />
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
            title="Edit Monthly Take-Home Pay"
          >
            <Edit2 className="w-3 h-3" />
            <span className="hidden sm:inline font-semibold">Edit</span>
          </button>
        </div>

        <div>
          <span className="font-display text-2xl font-bold text-white font-mono">
            ${budgetIncome.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span className="text-[11px] text-slate-400 block mt-0.5">
            Take-home pay &amp; recurring direct deposits
          </span>
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-500 group-hover:text-emerald-400/90 transition mt-2 pt-2 border-t border-white/5">
          <span className="flex items-center gap-1">
            <Edit2 className="w-2.5 h-2.5" /> Click card to adjust income
          </span>
          <span className="font-mono uppercase text-slate-400">{budgetPayFrequency}</span>
        </div>
      </div>

      {/* 2. Spent This Month (CLICK TO OPEN TRANSACTIONS ON DEMAND) */}
      <div
        onClick={() => toggleDashSpendDrawer("transactions")}
        className="p-4 rounded-xl bg-slate-900/70 border border-white/5 hover:border-teal-500/40 hover:bg-slate-900/90 transition cursor-pointer relative group"
        title="Click card to open monthly transactions list on demand"
      >
        <div className="flex items-center justify-between text-slate-400 mb-1.5">
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-md bg-rose-500/10 text-rose-400 flex items-center justify-center">
              <ArrowUp className="w-3.5 h-3.5" />
            </div>
            <span className="text-[11px] uppercase font-bold tracking-wider text-slate-300">Spent This Month</span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleDashSpendDrawer("transactions");
            }}
            className="text-slate-400 group-hover:text-teal-400 p-1 rounded hover:bg-white/5 transition flex items-center gap-1 text-[11px]"
          >
            <span className="font-mono text-[10px] text-slate-400 mr-0.5">{livingTxns.length} txns</span>
            <span className="text-teal-400 font-semibold hidden sm:inline">
              {dashSpendDrawer === "transactions" ? "Close ▲" : "Open List ▼"}
            </span>
          </button>
        </div>

        <span className="font-display text-2xl font-bold text-teal-400 font-mono block">
          ${totalSpent.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
        <span className="text-[11px] text-slate-400 block mt-0.5">
          From the transactions you have recorded
        </span>

        <div className="flex items-center justify-between text-[10px] text-slate-500 group-hover:text-teal-400/90 transition mt-2 pt-2 border-t border-white/5">
          <span className="flex items-center gap-1">
            <CreditCard className="w-2.5 h-2.5" /> Click card to open transactions on demand
          </span>
        </div>
      </div>

      {/* 3. Assigned Monthly Budget (REACTIVE & CLICK-TO-EDIT) */}
      <div
        onClick={handleOpenBudgetEditor}
        className="p-4 rounded-xl bg-slate-900/70 border border-white/5 hover:border-teal-500/40 hover:bg-slate-900/90 transition cursor-pointer relative group shadow-md hover:shadow-teal-500/10"
        title="Click card to open and edit monthly budget limits"
      >
        <div className="flex items-center justify-between text-slate-400 mb-1.5">
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-md bg-teal-500/10 text-teal-400 flex items-center justify-center">
              <Calculator className="w-3.5 h-3.5" />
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
              title="Open full budget editor"
            >
              <Edit2 className="w-3 h-3" />
              <span className="hidden sm:inline font-semibold">Edit</span>
            </button>
          </div>
        </div>

        <div className="flex items-baseline justify-between">
          <span className="font-display text-2xl font-bold text-white font-mono">
            ${totalBudget.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span className={`text-xs font-mono font-semibold ${budgetRemaining >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
            {budgetRemaining >= 0 ? `$${budgetRemaining.toFixed(2)} left` : `$${Math.abs(budgetRemaining).toFixed(2)} over`}
          </span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden mt-2">
          <div
            style={{ width: `${Math.min(100, budgetPct)}%` }}
            className={`h-full transition-all duration-500 ${budgetPct > 100 ? "bg-rose-500" : budgetPct > 90 ? "bg-amber-500" : "bg-teal-500"}`}
          />
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-500 group-hover:text-teal-400/90 transition mt-2 pt-2 border-t border-white/5">
          <span className="flex items-center gap-1">
            <SlidersHorizontal className="w-2.5 h-2.5" /> Click card to edit monthly budget
          </span>
          <span className="font-mono text-teal-300 font-semibold">{budgetPct}% used</span>
        </div>
      </div>
    </div>
  );
}
