import {
  Calculator,
  Check,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import { getCategoryIcon } from "./categories";

export default function EditBudgetModal({ budget, totalMin }) {
  const {
    budgetIncome,
    categories,
    draftCategories,
    handleDraftAutoBalanceDebt,
    handleDraftMatchSpend,
    handleSaveDraftBudget,
    handleUpdateDraftCategoryBudget,
    setDraftCategories,
    setShowAddCategoryModal,
    setShowEditBudgetModal,
  } = budget;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="glass-strong rounded-3xl p-6 sm:p-7 max-w-2xl w-full max-h-[90vh] flex flex-col border border-teal-500/30 shadow-2xl relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/30 text-teal-400 flex items-center justify-center">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-white">Edit Monthly Budget Limits</h3>
              <p className="text-xs text-slate-400">Make reactive edits to your category spending limits and target budget.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowEditBudgetModal(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Reactive KPI Bar Inside Modal */}
        {(() => {
          const liveTotal = draftCategories.reduce((s, c) => s + (parseFloat(c.budget) || 0), 0);
          const liveDebtMins = totalMin;
          const liveSurplus = budgetIncome - liveTotal - liveDebtMins;
          const livePct = budgetIncome > 0 ? Math.round((liveTotal / budgetIncome) * 100) : 0;

          return (
            <div className="space-y-3 mb-4 shrink-0">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-900/80 border border-teal-500/30">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Assigned Budget</span>
                  <span className="font-display text-lg font-bold text-teal-300 font-mono block mt-0.5">
                    ${liveTotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">{livePct}% of income</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/80 border border-white/5">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Monthly Income</span>
                  <span className="font-display text-lg font-bold text-white font-mono block mt-0.5">
                    ${budgetIncome.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="text-[10px] text-slate-500">Take-home net</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/80 border border-white/5">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Debt Minimums</span>
                  <span className="font-display text-lg font-bold text-white font-mono block mt-0.5">
                    ${liveDebtMins.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="text-[10px] text-emerald-400">Auto-isolated ($0 spend)</span>
                </div>

                <div className={`p-3 rounded-xl border ${liveSurplus >= 0 ? "bg-emerald-950/40 border-emerald-500/30" : "bg-rose-950/40 border-rose-500/30"}`}>
                  <span className={`text-[10px] uppercase font-bold tracking-wider block ${liveSurplus >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                    Payoff Buffer
                  </span>
                  <span className={`font-display text-lg font-bold font-mono block mt-0.5 ${liveSurplus >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
                    {liveSurplus >= 0 ? `+$${liveSurplus.toFixed(2)}` : `-$${Math.abs(liveSurplus).toFixed(2)}`}
                  </span>
                  <span className={`text-[10px] block ${liveSurplus >= 0 ? "text-emerald-400/80" : "text-rose-400/80"}`}>
                    {liveSurplus >= 0 ? "Safe extra payoff power" : "Exceeds monthly income!"}
                  </span>
                </div>
              </div>

              {/* Quick Adjustment Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-slate-950/50 border border-white/5 text-xs">
                <span className="text-slate-400 text-[11px] font-medium flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                  Quick Presets:
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleDraftAutoBalanceDebt}
                    className="px-2.5 py-1 rounded-lg bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 border border-teal-500/30 text-[11px] font-semibold transition"
                  >
                    ⚡ Auto-Build for Debt
                  </button>
                  <button
                    type="button"
                    onClick={handleDraftMatchSpend}
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-[11px] font-semibold transition"
                  >
                    🔄 Match Spend (+10%)
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddCategoryModal(true)}
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-[11px] font-semibold transition flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3 text-teal-400" />
                    Add Category
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Reactive Categories List (Scrollable) */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 min-h-0">
          {draftCategories.map((cat) => {
            const spent = parseFloat(cat.spent) || 0;
            const budget = parseFloat(cat.budget) || 0;
            const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
            const isOver = spent > budget;
            const maxSlider = Math.max(1000, Math.ceil((budget * 2) / 100) * 100);

            return (
              <div
                key={cat.id}
                className="p-3 rounded-xl bg-slate-900/60 border border-white/5 hover:border-white/15 transition space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-slate-800 border border-white/10 flex items-center justify-center shrink-0">
                      {getCategoryIcon(cat.icon || cat.name)}
                    </div>
                    <div className="min-w-0">
                      <span className="text-sm font-semibold text-white block truncate">{cat.name}</span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        Spent: <strong className="text-slate-300">${spent.toFixed(2)}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Direct Number Input */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-slate-400 text-xs font-mono">$</span>
                    <input
                      type="number"
                      step="10"
                      min="0"
                      value={cat.budget}
                      onChange={(e) => handleUpdateDraftCategoryBudget(cat.id, e.target.value)}
                      className="w-24 bg-slate-950 border border-teal-500/40 rounded-lg px-2.5 py-1 text-xs text-white font-mono text-right focus:outline-none focus:border-teal-400 font-semibold"
                    />
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        isOver ? "bg-rose-500/20 text-rose-300" : "bg-teal-500/20 text-teal-300"
                      }`}
                    >
                      {pct}% used
                    </span>
                  </div>
                </div>

                {/* Reactive Range Slider */}
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max={maxSlider}
                    step="25"
                    value={cat.budget}
                    onChange={(e) => handleUpdateDraftCategoryBudget(cat.id, e.target.value)}
                    className="w-full accent-teal-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-white/10 mt-4 shrink-0">
          <button
            type="button"
            onClick={() => setDraftCategories(categories.map((c) => ({ ...c })))}
            className="text-xs text-slate-400 hover:text-white transition"
          >
            Reset changes
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowEditBudgetModal(false)}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveDraftBudget}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white text-xs font-semibold shadow-md shadow-teal-500/20 flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              Save &amp; Apply Budget
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
