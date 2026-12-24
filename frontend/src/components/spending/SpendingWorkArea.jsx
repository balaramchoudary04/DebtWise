import { CreditCard, Layers } from "lucide-react";
import TransactionFilters from "./TransactionFilters";
import CategoryBudgets from "./CategoryBudgets";
import TransactionList from "./TransactionList";

export default function SpendingWorkArea({ budget, filteredTransactions, spendAccountOptions }) {
  const {
    sbSpendDrawer,
    setSbSpendDrawer,
    toggleSbSpendDrawer,
  } = budget;

  return (
    <div className="glass rounded-2xl p-6 border border-white/5 space-y-8">
      {/* Quick Section Switcher & Filters Toolbar (Click to Open / Close On Demand) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleSbSpendDrawer("transactions")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
              sbSpendDrawer === "transactions"
                ? "bg-teal-500/20 text-teal-300 border border-teal-500/40 shadow-sm"
                : "text-slate-400 hover:text-white hover:bg-white/5 border border-white/10"
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Transactions</span>
            <span className="text-[10px] text-slate-500 font-mono">
              {sbSpendDrawer === "transactions" ? "▲ Close" : "▼ Open"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => toggleSbSpendDrawer("budget")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
              sbSpendDrawer === "budget"
                ? "bg-teal-500/20 text-teal-300 border border-teal-500/40 shadow-sm"
                : "text-slate-400 hover:text-white hover:bg-white/5 border border-white/10"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Budget</span>
            <span className="text-[10px] text-slate-500 font-mono">
              {sbSpendDrawer === "budget" ? "▲ Close" : "▼ Open"}
            </span>
          </button>
          {sbSpendDrawer && (
            <button
              type="button"
              onClick={() => setSbSpendDrawer(null)}
              className="px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-white/5 border border-transparent transition"
            >
              ▲ Close
            </button>
          )}
        </div>

        {sbSpendDrawer === "transactions" && (
          <TransactionFilters budget={budget} spendAccountOptions={spendAccountOptions} />
        )}
      </div>

      {/* SECTION 1: CATEGORY BUDGET TARGETS (CLICK TO OPEN ON DEMAND) */}
      {sbSpendDrawer === "budget" && (
        <CategoryBudgets budget={budget} />
      )}

      {/* SECTION 2: TRANSACTIONS LIST (CLICK TO OPEN ON DEMAND) */}
      {sbSpendDrawer === "transactions" && (
        <TransactionList budget={budget} filteredTransactions={filteredTransactions} />
      )}
    </div>
  );
}
