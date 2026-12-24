import { ArrowDown, Check, X } from "lucide-react";

export default function IncomeModal({ budget, netPayNote = "Net pay after taxes and deductions." }) {
  const {
    handleSaveIncomeModal,
    setShowIncomeModal,
    setTempIncomeVal,
    setTempPayFreq,
    tempIncomeVal,
    tempPayFreq,
  } = budget;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="glass-strong rounded-3xl p-6 sm:p-7 max-w-md w-full border border-emerald-500/30 shadow-2xl relative">
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <ArrowDown className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-white">Edit Monthly Take-Home Income</h3>
              <p className="text-xs text-slate-400">Update your monthly recurring net inflow.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowIncomeModal(false)}
            className="p-1 rounded text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 mb-1 font-medium">Monthly Take-Home Pay ($)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-mono text-sm">$</span>
              <input
                type="number"
                step="50"
                value={tempIncomeVal}
                onChange={(e) => setTempIncomeVal(e.target.value)}
                className="w-full bg-slate-950 border border-emerald-500/50 rounded-xl pl-8 pr-3 py-2 text-white font-mono text-base focus:outline-none focus:border-emerald-400 font-semibold"
                autoFocus
              />
            </div>
            <span className="text-[11px] text-slate-500 block mt-1">{netPayNote}</span>
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-medium">Pay Frequency</label>
            <select
              value={tempPayFreq}
              onChange={(e) => setTempPayFreq(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-400"
            >
              <option value="monthly">Monthly (1x / month)</option>
              <option value="semi-monthly">Semi-Monthly (2x / month)</option>
              <option value="bi-weekly">Bi-Weekly (Every 2 weeks)</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-white/5 flex items-center justify-between">
            <span className="text-slate-400 font-medium">Total Monthly Net Inflow:</span>
            <span className="font-mono font-bold text-emerald-400 text-base">
              ${(parseFloat(tempIncomeVal) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => setShowIncomeModal(false)}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveIncomeModal}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-md shadow-emerald-600/25 flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              Save Income
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
