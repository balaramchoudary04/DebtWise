import { Edit2, Layers, Plus, SlidersHorizontal } from "lucide-react";
import { getCategoryIcon } from "../budget/categories";

export default function CategoryBudgets({ budget }) {
  const {
    categories,
    handleOpenBudgetEditor,
    setShowAddCategoryModal,
  } = budget;

  return (
    <div id="spending-budget-categories-grid" className="space-y-4 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
        <div className="flex items-center gap-2">
          <h4 className="text-xs uppercase font-bold text-slate-300 tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-teal-400" />
            Category Budget Targets ({categories.length})
          </h4>
          <span className="text-[10px] text-slate-500 hidden sm:inline">• Click limit value or card to adjust</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleOpenBudgetEditor}
            className="px-3 py-1.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 text-xs font-semibold border border-teal-500/30 flex items-center gap-1.5 transition"
          >
            <SlidersHorizontal className="w-3 h-3" />
            Edit Limits
          </button>
          <button
            type="button"
            onClick={() => setShowAddCategoryModal(true)}
            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-semibold border border-white/10 flex items-center gap-1.5 transition"
          >
            <Plus className="w-3 h-3" />
            Add Category
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {categories.map((cat) => {
          const spent = Number(cat.spent) || 0;
          const budget = Number(cat.budget) || 0;
          const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
          const diff = budget - spent;
          const barColor = pct > 100 ? "bg-rose-500" : pct > 90 ? "bg-amber-500" : "bg-teal-500";

          return (
            <div
              key={cat.id}
              className="p-4 rounded-xl bg-slate-900/60 border border-white/5 hover:border-white/15 transition flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20 flex items-center justify-center shrink-0">
                    {getCategoryIcon(cat.icon || cat.name)}
                  </div>
                  <span className="text-white font-medium text-xs truncate">{cat.name}</span>
                </div>
              </div>

              <div className="flex items-baseline justify-between text-xs mb-1.5">
                <span className="text-slate-400 text-[11px]">
                  Spent: <strong className="text-white font-mono">${spent.toFixed(2)}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleOpenBudgetEditor}
                  className="text-slate-400 hover:text-teal-400 text-[11px] flex items-center gap-1 group"
                  title="Click to edit budget limit"
                >
                  <span>Limit:</span>
                  <strong className="text-teal-300 font-mono group-hover:underline">${budget.toFixed(2)}</strong>
                  <Edit2 className="w-2.5 h-2.5 text-slate-500 group-hover:text-teal-400" />
                </button>
              </div>

              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden mb-1.5">
                <div style={{ width: `${Math.min(100, pct)}%` }} className={`h-full transition-all duration-300 ${barColor}`} />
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
