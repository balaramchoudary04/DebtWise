import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { DEFAULT_WIDGETS } from "./widgets";

export default function LayoutModal({ layout }) {
  const {
    dragOverModalIndex,
    draggedModalIndex,
    moveWidget,
    resetLayout,
    saveLayout,
    setDragOverModalIndex,
    setDraggedModalIndex,
    setShowLayoutModal,
    toggleWidgetVisibility,
    widgets,
  } = layout;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="glass-strong rounded-2xl p-6 w-full max-w-lg border border-white/15 shadow-2xl relative">
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display text-lg font-medium text-white">Arrange Dashboard Widgets</h3>
              <p className="text-xs text-slate-400">Drag items to reorder, use arrows, or toggle visibility</p>
            </div>
          </div>
          <button
            onClick={() => setShowLayoutModal(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
          {widgets.map((widget, index) => {
            const meta = DEFAULT_WIDGETS.find((dw) => dw.id === widget.id) || { title: widget.id, desc: "" };
            const isModalDragging = draggedModalIndex === index;
            const isModalDragOver = dragOverModalIndex === index;

            return (
              <div
                key={widget.id}
                draggable={true}
                onDragStart={(e) => {
                  setDraggedModalIndex(index);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", index.toString());
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (dragOverModalIndex !== index) {
                    setDragOverModalIndex(index);
                  }
                }}
                onDragLeave={() => {
                  if (dragOverModalIndex === index) {
                    setDragOverModalIndex(null);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggedModalIndex === null || draggedModalIndex === index) {
                    setDraggedModalIndex(null);
                    setDragOverModalIndex(null);
                    return;
                  }
                  const updated = [...widgets];
                  const [moved] = updated.splice(draggedModalIndex, 1);
                  updated.splice(index, 0, moved);
                  saveLayout(updated);
                  setDraggedModalIndex(null);
                  setDragOverModalIndex(null);
                }}
                onDragEnd={() => {
                  setDraggedModalIndex(null);
                  setDragOverModalIndex(null);
                }}
                className={`p-3 rounded-xl border transition cursor-grab active:cursor-grabbing flex items-center justify-between gap-3 ${
                  isModalDragging
                    ? "opacity-30 border-blue-400 bg-blue-950/40"
                    : isModalDragOver
                    ? "border-blue-500 bg-blue-600/15 ring-2 ring-blue-500/50 scale-[1.01]"
                    : widget.visible
                    ? "bg-white/[0.03] border-white/10 hover:border-white/20"
                    : "bg-slate-900/40 border-white/5 opacity-50"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <GripVertical className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="font-mono text-xs font-bold text-slate-400 w-5 text-center">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <h4 className="font-medium text-sm text-white truncate">{meta.title}</h4>
                    <p className="text-[11px] text-slate-400 truncate">{meta.desc}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveWidget(index, -1)}
                    disabled={index === 0}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-slate-300 hover:text-white"
                    title="Move Up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveWidget(index, 1)}
                    disabled={index === widgets.length - 1}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-slate-300 hover:text-white"
                    title="Move Down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWidgetVisibility(widget.id)}
                    className={`p-1.5 rounded-lg transition ${
                      widget.visible
                        ? "bg-blue-600/20 text-blue-400 border border-blue-500/30 hover:bg-blue-600/30"
                        : "bg-white/5 text-slate-500 hover:text-slate-300"
                    }`}
                    title={widget.visible ? "Hide widget" : "Show widget"}
                  >
                    {widget.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-white/10 mt-4">
          <button
            onClick={resetLayout}
            className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1.5 font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset to default
          </button>
          <button
            onClick={() => setShowLayoutModal(false)}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-[0_0_15px_rgba(37,99,235,0.4)] transition"
          >
            Save &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
}
