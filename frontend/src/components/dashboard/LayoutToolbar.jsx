import { Check, GripVertical, RotateCcw, SlidersHorizontal } from "lucide-react";

export default function LayoutToolbar({ layout }) {
  const {
    resetLayout,
    setCustomizingLayout,
    setShowLayoutModal,
  } = layout;

  return (
    <div className="glass-strong border border-blue-500/40 rounded-2xl p-4 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xl animate-fade-up sticky top-4 z-40">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0">
          <SlidersHorizontal className="w-5 h-5" />
        </div>
        <div>
          <h4 className="font-display font-medium text-white text-base">Arranging Dashboard Widgets</h4>
          <p className="text-xs text-slate-300">
            Reorder widgets with Up/Down buttons or toggle visibility. Changes persist across visits.
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
        <button
          onClick={() => setShowLayoutModal(true)}
          className="px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 text-xs font-medium transition flex items-center gap-1.5"
        >
          <GripVertical className="w-3.5 h-3.5 text-blue-400" />
          Manager List
        </button>
        <button
          onClick={resetLayout}
          className="px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 text-xs font-medium transition flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
        <button
          onClick={() => setCustomizingLayout(false)}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium shadow-[0_0_20px_rgba(37,99,235,0.4)] transition flex items-center gap-1.5"
        >
          <Check className="w-3.5 h-3.5" />
          Done
        </button>
      </div>
    </div>
  );
}
