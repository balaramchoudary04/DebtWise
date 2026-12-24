import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
} from "lucide-react";

export default function WidgetControls({ index, layout, meta, widget }) {
  const {
    moveWidget,
    toggleWidgetVisibility,
    widgets,
  } = layout;

  return (
    <div className="mb-4 pb-3 border-b border-blue-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div
        className="flex items-center gap-2 cursor-grab active:cursor-grabbing select-none"
        title="Click and drag to reorder"
      >
        <GripVertical className="w-4 h-4 text-blue-400 shrink-0" />
        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
          #{index + 1}
        </span>
        <span className="font-display font-medium text-white text-sm">
          {meta.title}
        </span>
        <span className="text-[10px] text-slate-400 font-normal hidden sm:inline">(Drag to reorder)</span>
        {!widget.visible && (
          <span className="text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded font-bold">
            Hidden in normal view
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5 self-start sm:self-auto">
        <button
          type="button"
          onClick={() => moveWidget(index, -1)}
          disabled={index === 0}
          className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-slate-300 hover:text-white text-xs flex items-center gap-1 border border-white/10"
          title="Move Up"
        >
          <ArrowUp className="w-3.5 h-3.5" /> Up
        </button>
        <button
          type="button"
          onClick={() => moveWidget(index, 1)}
          disabled={index === widgets.length - 1}
          className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-slate-300 hover:text-white text-xs flex items-center gap-1 border border-white/10"
          title="Move Down"
        >
          <ArrowDown className="w-3.5 h-3.5" /> Down
        </button>
        <button
          type="button"
          onClick={() => toggleWidgetVisibility(widget.id)}
          className={`px-2.5 py-1 rounded-lg text-xs flex items-center gap-1 border transition ${
            widget.visible
              ? "bg-white/5 hover:bg-white/10 text-slate-300 border-white/10"
              : "bg-amber-500/20 text-amber-300 border-amber-500/30"
          }`}
          title={widget.visible ? "Hide from normal view" : "Show in normal view"}
        >
          {widget.visible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {widget.visible ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}
