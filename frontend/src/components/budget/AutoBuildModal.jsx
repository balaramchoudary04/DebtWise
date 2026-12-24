import { Sparkles, X } from "lucide-react";

export default function AutoBuildModal({ budget }) {
  const {
    applyAutoBuiltBudget,
    autoBuildResult,
    autoIntensity,
    handleOpenAutoBuildModal,
    setShowAutoBuildModal,
  } = budget;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="glass-strong rounded-2xl p-6 w-full max-w-lg border border-teal-500/30 shadow-2xl relative">
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-teal-400" />
            <h3 className="font-display text-base font-semibold text-white">
              Auto-Build Budget for Debt Payoff
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowAutoBuildModal(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-300 mb-4">
          DebtWise trims this month's flexible spending to free up extra cash for your debts:
        </p>

        {/* Intensity Selector */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <button
            type="button"
            onClick={() => handleOpenAutoBuildModal("relaxed")}
            className={`p-2.5 rounded-xl border text-left text-xs transition ${
              autoIntensity === "relaxed"
                ? "bg-teal-500/20 border-teal-500 text-teal-300"
                : "bg-slate-900/40 border-white/5 text-slate-400 hover:text-white"
            }`}
          >
            <span className="block font-bold">Comfortable</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Trim 5%</span>
          </button>
          <button
            type="button"
            onClick={() => handleOpenAutoBuildModal("balanced")}
            className={`p-2.5 rounded-xl border text-left text-xs transition ${
              autoIntensity === "balanced"
                ? "bg-teal-500/20 border-teal-500 text-teal-300"
                : "bg-slate-900/40 border-white/5 text-slate-400 hover:text-white"
            }`}
          >
            <span className="block font-bold">Balanced</span>
            <span className="text-[10px] text-teal-400 block mt-0.5">Trim 10%</span>
          </button>
          <button
            type="button"
            onClick={() => handleOpenAutoBuildModal("aggressive")}
            className={`p-2.5 rounded-xl border text-left text-xs transition ${
              autoIntensity === "aggressive"
                ? "bg-teal-500/20 border-teal-500 text-teal-300"
                : "bg-slate-900/40 border-white/5 text-slate-400 hover:text-white"
            }`}
          >
            <span className="block font-bold">Aggressive</span>
            <span className="text-[10px] text-emerald-400 block mt-0.5">Trim 20%</span>
          </button>
        </div>

        {/* Projected Impact Preview */}
        <div className="p-3 rounded-xl bg-slate-950/70 border border-white/5 grid grid-cols-3 gap-2 text-center text-xs mb-4">
          <div>
            <span className="text-[10px] text-slate-400 uppercase block">Extra Payoff Power</span>
            <span className="font-mono font-bold text-emerald-400 text-sm">
              +${autoBuildResult.target_surplus.toFixed(2)}/mo
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase block">Time Saved</span>
            <span className="font-mono font-bold text-teal-300 text-sm">
              {autoBuildResult.projected_months_saved} Months
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase block">Interest Saved</span>
            <span className="font-mono font-bold text-emerald-300 text-sm">
              ${autoBuildResult.projected_interest_saved.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => setShowAutoBuildModal(false)}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={applyAutoBuiltBudget}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white text-xs font-semibold shadow-md shadow-teal-500/20"
          >
            Apply This Budget
          </button>
        </div>
      </div>
    </div>
  );
}
