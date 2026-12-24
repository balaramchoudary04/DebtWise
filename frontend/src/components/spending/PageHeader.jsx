import { Plus, Sparkles } from "lucide-react";

export default function PageHeader({ budget }) {
  const {
    handleOpenAutoBuildModal,
    setShowAddTxModal,
  } = budget;

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/5">
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-1">
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-light tracking-tight text-white">
          Spending &amp; Budget Planner
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Individual tracking hub for your monthly income, living expenses across all accounts, and custom budget limits.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2 self-start md:self-auto shrink-0">
        <button
          type="button"
          onClick={() => setShowAddTxModal(true)}
          className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold shadow-md shadow-teal-600/25 flex items-center gap-1.5 transition active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Transaction
        </button>
        <button
          type="button"
          onClick={() => handleOpenAutoBuildModal("balanced")}
          className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-semibold border border-white/10 flex items-center gap-1.5 transition"
        >
          <Sparkles className="w-3.5 h-3.5 text-teal-400" />
          Auto-Build for Debt
        </button>
      </div>
    </div>
  );
}
