import { ChevronRight, CreditCard, Plus, X } from "lucide-react";
import { formatTxDate, getCategoryColorClass, getCategoryIcon } from "../budget/categories";

export default function TransactionList({ budget, filteredTransactions }) {
  const {
    handleDeleteTransaction,
    handleUpdateTxCategory,
    setShowAddTxModal,
    setTxAccountFilter,
    setTxCategoryFilter,
    setTxSearch,
    transactions,
  } = budget;

  return (
    <div id="spending-tx-list-table" className="space-y-3 pt-6 border-t border-white/5 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
        <div className="flex items-center gap-2">
          <h4 className="text-xs uppercase font-bold text-slate-300 tracking-wider flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-teal-400" />
            All Account Transactions ({filteredTransactions.length})
          </h4>
          <span className="text-[10px] text-emerald-400 font-semibold hidden sm:inline">• Debt transfers excluded</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 mr-2">Showing {filteredTransactions.length} of {transactions.length} total</span>
          <button
            type="button"
            onClick={() => setShowAddTxModal(true)}
            className="px-3 py-1.5 rounded-lg bg-teal-600/20 hover:bg-teal-600/30 text-teal-300 text-xs font-semibold border border-teal-500/30 flex items-center gap-1.5 transition"
          >
            <Plus className="w-3 h-3" />
            Add Transaction
          </button>
        </div>
      </div>

      {filteredTransactions.length === 0 ? (
        <div className="p-10 text-center rounded-2xl bg-slate-900/40 border border-white/5">
          <p className="text-sm text-slate-400">No transactions match your current filters.</p>
          <button
            type="button"
            onClick={() => {
              setTxSearch("");
              setTxAccountFilter("all");
              setTxCategoryFilter("all");
            }}
            className="mt-2 text-xs font-semibold text-teal-400 hover:underline"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
          {filteredTransactions.map((tx) => (
            <div
              key={tx.transaction_id}
              className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 hover:border-white/15 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-slate-800/80 border border-white/10 flex items-center justify-center shrink-0">
                  {getCategoryIcon(tx.category)}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-white truncate">{tx.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 text-slate-400 border border-white/10 flex items-center gap-1 font-mono">
                      <CreditCard className="w-2.5 h-2.5 text-teal-400" />
                      {tx.account_name}
                    </span>
                  </div>

                  {/* Category Selector Underneath Each Transaction */}
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="text-[11px] text-slate-500 font-mono">
                      {formatTxDate(tx.date)}
                    </span>
                    <span className="text-slate-600">•</span>

                    <div className="relative inline-flex items-center">
                      <select
                        value={tx.category}
                        onChange={(e) => handleUpdateTxCategory(tx.transaction_id, e.target.value)}
                        className={`text-[11px] font-semibold rounded-lg px-2 py-0.5 border cursor-pointer appearance-none pr-5 focus:outline-none transition ${getCategoryColorClass(
                          tx.category
                        )}`}
                        title="Click to assign or reassign category"
                      >
                        <option value="Utilities">⚡ Utilities</option>
                        <option value="Food & Dining">🍽️ Food & Dining</option>
                        <option value="Shopping">🛍️ Shopping</option>
                        <option value="Entertainment">🎬 Entertainment</option>
                        <option value="Groceries">🛒 Groceries</option>
                        <option value="Transportation">🚗 Transportation</option>
                        <option value="Healthcare">🩺 Healthcare</option>
                        <option value="Subscriptions">📱 Subscriptions</option>
                        <option value="Housing">🏠 Housing</option>
                        <option value="Debt Transfer (Excluded)">🛡️ Debt Transfer (Excluded)</option>
                        <option value="Other">💵 Other</option>
                      </select>
                      <ChevronRight className="w-3 h-3 text-slate-400 absolute right-1 pointer-events-none rotate-90" />
                    </div>

                    {tx.is_internal_transfer && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase">
                        Debt payment (not spending)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 self-end sm:self-center">
                {tx.is_internal_transfer ? (
                  <div className="text-right">
                    <span className="font-mono text-sm font-semibold text-slate-400 line-through block">
                      ${Number(tx.amount).toFixed(2)}
                    </span>
                    <span className="font-mono text-xs font-bold text-emerald-400 block">
                      $0.00 spend
                    </span>
                  </div>
                ) : (
                  <span className="font-mono text-sm font-bold text-white">
                    -${Number(tx.amount).toFixed(2)}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => handleDeleteTransaction(tx.transaction_id)}
                  className="p-1 rounded text-slate-500 hover:text-rose-400 opacity-60 group-hover:opacity-100 transition"
                  title="Delete transaction"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
