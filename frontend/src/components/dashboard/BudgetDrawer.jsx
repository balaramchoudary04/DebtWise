import { toast } from "sonner";
import { Check, Edit2, Layers, X } from "lucide-react";
import { getCategoryIcon } from "../budget/categories";

export default function BudgetDrawer({ budget }) {
  const {
    budgetMode,
    categories,
    editingCategoryId,
    handleUpdateCategoryBudget,
    setBudgetMode,
    setEditingCategoryId,
    setTempCategoryBudget,
    tempCategoryBudget,
  } = budget;

  return (
    <div id="spend-categories-grid-section" className="space-y-3 mb-6 pt-4 border-t border-white/5 animate-fadeIn">
    <div className="flex items-center justify-between">
      <h4 className="text-xs uppercase font-bold text-slate-300 tracking-wider flex items-center gap-1.5">
        <Layers className="w-3.5 h-3.5 text-teal-400" />
        Category Budget Targets ({categories.length})
      </h4>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 text-[11px]">Click limit value to adjust your budget</span>
          {budgetMode === "auto_debt" && (
            <button
              type="button"
              onClick={() => {
                setBudgetMode("custom");
                toast.info("Switched to custom budget mode. You can edit any budget limit directly.");
              }}
              className="text-teal-400 hover:text-teal-300 text-xs font-semibold flex items-center gap-1"
            >
              Customize Limits
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {categories.map((cat) => {
          const spent = Number(cat.spent) || 0;
          const budget = Number(cat.budget) || 0;
          const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
          const diff = budget - spent;
          const isEditing = editingCategoryId === cat.id;

          return (
            <div
              key={cat.id}
              className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 hover:border-white/15 transition flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20 flex items-center justify-center shrink-0">
                    {getCategoryIcon(cat.name || cat.icon)}
                  </div>
                  <span className="text-white font-medium text-xs truncate">{cat.name}</span>
                </div>
                {cat.auto_recommended && budgetMode === "auto_debt" && (
                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-teal-500/15 text-teal-300 shrink-0">
                    Debt Target
                  </span>
                )}
              </div>

              {/* Spent vs Budget */}
              <div className="flex items-baseline justify-between text-xs mb-1.5">
                <span className="text-slate-400 text-[11px]">
                  Spent: <strong className="text-white font-mono">${spent.toFixed(2)}</strong>
                </span>

                {isEditing ? (
                  <div className="flex items-center gap-1">
                    <span className="text-slate-400 text-xs">$</span>
                    <input
                      type="number"
                      value={tempCategoryBudget}
                      onChange={(e) => setTempCategoryBudget(e.target.value)}
                      className="w-16 bg-slate-950 border border-teal-500 rounded px-1 py-0.5 text-xs text-white font-mono text-right"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => handleUpdateCategoryBudget(cat.id, tempCategoryBudget)}
                      className="p-1 rounded bg-teal-600 text-white hover:bg-teal-500"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCategoryId(null)}
                      className="p-1 rounded bg-white/5 text-slate-400"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategoryId(cat.id);
                      setTempCategoryBudget(String(budget));
                    }}
                    className="text-slate-400 hover:text-teal-400 text-[11px] flex items-center gap-1 group"
                    title="Click to edit budget limit"
                  >
                    <span>Limit:</span>
                    <strong className="text-teal-300 font-mono group-hover:underline">${budget.toFixed(2)}</strong>
                    <Edit2 className="w-2.5 h-2.5 text-slate-500 group-hover:text-teal-400" />
                  </button>
                )}
              </div>

              {/* Visual Meter */}
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden mb-1.5">
                <div
                  style={{ width: `${Math.min(100, pct)}%` }}
                  className={`h-full transition-all duration-300 ${
                    pct > 100 ? "bg-rose-500" : pct > 90 ? "bg-amber-500" : "bg-teal-500"
                  }`}
                />
              </div>

              <div className="flex items-center justify-between text-[10px]">
                <span className="text-slate-500 font-mono">{pct}% used</span>
                <span className={`font-mono font-medium ${diff >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                  {diff >= 0 ? `$${diff.toFixed(2)} left` : `$${Math.abs(diff).toFixed(2)} over`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
