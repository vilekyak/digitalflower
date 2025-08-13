import { LuPin, LuPinOff, LuShapes, LuTrash2 } from "react-icons/lu";
import type { ShapePreset } from "./CanvasBoard";

export default function ShapesPanel({
  open,
  pinned,
  onPinToggle,
  onClose,
  onPick,
  selectedShape,
  onDeleteSelected,
  onColorChange,
}: {
  open: boolean;
  pinned: boolean;
  onPinToggle: () => void;
  onClose: () => void;
  onPick: (preset: ShapePreset) => void;
  selectedShape?: { id: string; fill?: string } | null;
  onDeleteSelected?: () => void;
  onColorChange?: (color: string) => void;
}) {
  if (!open) return null;

  const shapes: { label: string; preset: ShapePreset; icon: string }[] = [
    {
      label: "Rectangle",
      preset: { kind: "rect", fill: "#3b82f6" },
      icon: "▭",
    },
    {
      label: "Rounded Rect",
      preset: { kind: "roundRect", fill: "#8b5cf6" },
      icon: "▭",
    },
    { label: "Circle", preset: { kind: "circle", fill: "#ef4444" }, icon: "●" },
    {
      label: "Triangle",
      preset: { kind: "triangle", fill: "#10b981" },
      icon: "▲",
    },
    {
      label: "Diamond",
      preset: { kind: "diamond", fill: "#f59e0b" },
      icon: "◆",
    },
    {
      label: "Pentagon",
      preset: { kind: "pentagon", fill: "#06b6d4" },
      icon: "⬟",
    },
    {
      label: "Hexagon",
      preset: { kind: "hexagon", fill: "#84cc16" },
      icon: "⬡",
    },
    {
      label: "Octagon",
      preset: { kind: "octagon", fill: "#ec4899" },
      icon: "⬢",
    },
    { label: "Star", preset: { kind: "star", fill: "#f97316" }, icon: "★" },
    { label: "Burst", preset: { kind: "burst", fill: "#6366f1" }, icon: "✶" },
    { label: "Arrow", preset: { kind: "arrow", stroke: "#1e293b" }, icon: "→" },
    { label: "Line", preset: { kind: "line", stroke: "#64748b" }, icon: "─" },
  ];

  return (
    <div
      className="absolute left-20 top-0 h-full w-[360px] bg-white border-r border-slate-200 shadow-2xl z-40 flex flex-col"
      onMouseLeave={() => {
        if (!pinned) onClose();
      }}
    >
      {/* Header */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200">
        <div className="font-semibold text-slate-800 inline-flex items-center gap-2">
          <LuShapes /> Shapes
        </div>
        <button
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
          title={pinned ? "Unpin" : "Pin"}
          onClick={onPinToggle}
        >
          {pinned ? <LuPin /> : <LuPinOff />}
        </button>
      </div>

      {/* Shapes grid */}
      <div className="p-4 space-y-4 overflow-y-auto">
        <div className="text-xs font-medium text-slate-500 uppercase">
          Basic Shapes
        </div>
        <div className="grid grid-cols-3 gap-3">
          {shapes.map((shape) => (
            <button
              key={shape.label}
              className="h-20 flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 hover:border-violet-500 hover:shadow transition-all"
              onClick={() => onPick(shape.preset)}
              title={shape.label}
            >
              <div className="text-2xl">{shape.icon}</div>
              <div className="text-xs font-medium text-slate-600">
                {shape.label}
              </div>
            </button>
          ))}
        </div>
        {selectedShape && (
          <div className="mt-4 p-3 rounded-xl border border-slate-200">
            <div className="text-xs font-medium text-slate-500 uppercase mb-2">
              Selected shape
            </div>
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm text-slate-700 truncate">
                ID: {selectedShape.id.slice(0, 6)}…
              </div>
              <button
                title="Delete this shape"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-400 text-red-600 hover:bg-red-50 text-sm"
                onClick={onDeleteSelected}
              >
                <LuTrash2 /> Delete
              </button>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                Fill / Stroke color
              </label>
              <input
                type="color"
                className="w-12 h-10 rounded-md border border-slate-300 p-1"
                value={selectedShape.fill || "#000000"}
                onChange={(e) => onColorChange?.(e.target.value)}
                aria-label="Shape color"
                title="Shape color"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
