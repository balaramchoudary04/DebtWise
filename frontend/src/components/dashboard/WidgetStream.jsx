import { toast } from "sonner";
import { DEFAULT_WIDGETS } from "./widgets";
import WidgetControls from "./WidgetControls";

export default function WidgetStream({ layout, renderWidgetContent }) {
  const {
    customizingLayout,
    dragOverWidgetIndex,
    draggedWidgetIndex,
    saveLayout,
    setDragOverWidgetIndex,
    setDraggedWidgetIndex,
    widgets,
  } = layout;

  return (
    <div className="space-y-2">
      {widgets.map((widget, index) => {
        const meta = DEFAULT_WIDGETS.find((dw) => dw.id === widget.id) || { title: widget.id };
        if (!widget.visible && !customizingLayout) return null;

        const isDragging = draggedWidgetIndex === index;
        const isDragOver = dragOverWidgetIndex === index;

        return (
          <div
            key={widget.id}
            id={widget.id === "spend_budget_planner" ? "spend-budget-planner" : `widget-${widget.id}`}
            draggable={customizingLayout}
            onDragStart={(e) => {
              setDraggedWidgetIndex(index);
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", index.toString());
            }}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "move";
              if (dragOverWidgetIndex !== index) {
                setDragOverWidgetIndex(index);
              }
            }}
            onDragLeave={() => {
              if (dragOverWidgetIndex === index) {
                setDragOverWidgetIndex(null);
              }
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (draggedWidgetIndex === null || draggedWidgetIndex === index) {
                setDraggedWidgetIndex(null);
                setDragOverWidgetIndex(null);
                return;
              }
              const updated = [...widgets];
              const [moved] = updated.splice(draggedWidgetIndex, 1);
              updated.splice(index, 0, moved);
              saveLayout(updated);
              setDraggedWidgetIndex(null);
              setDragOverWidgetIndex(null);
              toast.success("Widget order updated!");
            }}
            onDragEnd={() => {
              setDraggedWidgetIndex(null);
              setDragOverWidgetIndex(null);
            }}
            className={`transition-all duration-200 ${
              customizingLayout
                ? `p-4 rounded-3xl border-2 border-dashed mb-8 relative ${
                    isDragging
                      ? "opacity-30 border-blue-400 bg-blue-950/40 scale-[0.99]"
                      : isDragOver
                      ? "border-blue-500 bg-blue-600/15 ring-2 ring-blue-500 shadow-[0_0_35px_rgba(37,99,235,0.3)] scale-[1.01]"
                      : "border-blue-500/40 bg-blue-950/10 hover:border-blue-400/70"
                  }`
                : ""
            }`}
          >
            {customizingLayout && (
              <WidgetControls index={index} layout={layout} meta={meta} widget={widget} />
            )}

            {renderWidgetContent(widget.id)}
          </div>
        );
      })}
    </div>
  );
}
