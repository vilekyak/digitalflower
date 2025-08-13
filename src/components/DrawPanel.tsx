import { useState } from "react";
import { LuPin, LuPinOff, LuX } from "react-icons/lu";
import { FaMousePointer } from "react-icons/fa";
import { PiPenNibBold, PiHighlighterBold, PiPencilBold } from "react-icons/pi";
import { FaEraser } from "react-icons/fa6";

type DrawTool =
  | "select"
  | "pen"
  | "highlighter"
  | "pencil"
  | "eraser"
  | "shape"
  | "text"
  | "table";

export default function DrawPanel({
  open,
  pinned,
  onPinToggle,
  onClose,
  onPick,
  selectedStroke,
  onDeleteSelectedStroke,
}: {
  open: boolean;
  pinned: boolean;
  onPinToggle: () => void;
  onClose: () => void;
  onPick: (t: DrawTool, option?: string) => void;
  selectedStroke?: { id: string; color?: string } | null;
  onDeleteSelectedStroke?: () => void;
}) {
  const [selected, setSelected] = useState<DrawTool>("pen");

  if (!open) return null;

  // Left column tools
  const mainTools: { id: DrawTool; icon: React.ReactNode; label: string }[] = [
    { id: "select", icon: <FaMousePointer />, label: "Select" },
    { id: "pen", icon: <PiPenNibBold />, label: "Pen" },
    { id: "highlighter", icon: <PiHighlighterBold />, label: "Highlighter" },
    { id: "pencil", icon: <PiPencilBold />, label: "Pencil" },
    { id: "eraser", icon: <FaEraser />, label: "Eraser" },
  ];

  // Options for tools
  const toolOptions: Record<string, { color: string; label: string }[]> = {
    pen: [
      { color: "#3b82f6", label: "Blue" },
      { color: "#ef4444", label: "Red" },
      { color: "#facc15", label: "Yellow" },
    ],
    highlighter: [
      { color: "#facc15", label: "Yellow" },
      { color: "#ef4444", label: "Red" },
      { color: "#3b82f6", label: "Blue" },
    ],
    pencil: [
      { color: "#000000", label: "Black" },
      { color: "#6b7280", label: "Grey" },
    ],
  };

  return (
    <div
      className="absolute left-20 top-0 h-full flex z-50"
      onMouseLeave={() => {
        if (!pinned) onClose();
      }}
    >
      {/* Left main toolbar */}
      <div className="bg-white border-r border-slate-200 shadow-lg flex flex-col items-center py-3 gap-2 rounded-r-xl">
        <div className="flex items-center justify-between w-full px-2 mb-1">
          <button
            title="close"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-slate-100 text-slate-600"
          >
            <LuX />
          </button>
          <button
            onClick={onPinToggle}
            className="p-1 rounded-lg hover:bg-slate-100 text-slate-600"
            title={pinned ? "Unpin" : "Pin"}
          >
            {pinned ? <LuPin /> : <LuPinOff />}
          </button>
        </div>

        {mainTools.map((t) => (
          <button
            key={t.id}
            className={`w-10 h-10 flex items-center justify-center rounded-lg text-xl transition ${
              selected === t.id
                ? "bg-slate-200 text-slate-900"
                : "text-slate-600 hover:bg-slate-100"
            }`}
            onClick={() => {
              setSelected(t.id);
              onPick(t.id);
            }}
            title={t.label}
          >
            {t.icon}
          </button>
        ))}
      </div>

      {/* Right fly-out for tool options */}
      {toolOptions[selected] && (
        <div className="bg-white border border-slate-200 shadow-lg flex flex-col items-center py-3 gap-3 ml-2 rounded-xl">
          {toolOptions[selected].map((opt) => (
            <button
              key={opt.label}
              className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-slate-100"
              title={opt.label}
              onClick={() => onPick(selected, opt.label)}
            >
              <div
                className="w-6 h-6 rounded"
                style={{ backgroundColor: opt.color }}
              />
            </button>
          ))}
        </div>
      )}
      {selectedStroke && (
        <div className="bg-white border border-slate-200 shadow-lg flex flex-col gap-2 ml-2 rounded-xl mt-2 p-3 w-[220px]">
          <div className="text-xs font-medium text-slate-500 uppercase">
            Selected stroke
          </div>
          <div className="text-sm text-slate-700 truncate">
            ID: {selectedStroke.id.slice(0, 6)}…
          </div>
          <button
            className="self-end inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-400 text-red-600 hover:bg-red-50 text-sm"
            onClick={onDeleteSelectedStroke}
            title="Delete this stroke"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
