// import { useRef } from "react";
import { LuPin, LuPinOff } from "react-icons/lu";
import type { BackgroundTemplate } from "../types";

type Props = {
  open: boolean;
  pinned: boolean;
  onPinToggle: () => void;
  onClose: () => void;
  onPick: (tpl: BackgroundTemplate) => void;
  templates: BackgroundTemplate[];
};

export default function DesignPanel({ open, pinned, onPinToggle, onClose, onPick, templates }: Props) {
  if (!open) return null;

  return (
    <div
      className="absolute left-20 top-0 h-full w-[360px] bg-white border-r border-slate-200 shadow-2xl z-40 flex flex-col"
      onMouseLeave={() => { if (!pinned) onClose(); }}
    >
      <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200">
        <div className="font-semibold text-slate-800">Templates</div>
        <button
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
          title={pinned ? "Unpin" : "Pin"}
          onClick={onPinToggle}
        >
          {pinned ? <LuPin /> : <LuPinOff />}
        </button>
      </div>

      <div className="p-4 overflow-y-auto space-y-4">
        <div className="text-xs font-medium text-slate-500 uppercase">Background Templates</div>

        <div className="grid grid-cols-2 gap-4">
          {templates.map((t) => (
            <button
              key={t.id}
              onClick={() => onPick(t)}
              className="rounded-xl overflow-hidden bg-slate-50 border border-slate-200 hover:border-blue-400 hover:shadow-md transition"
              title={t.name}
            >
              <div className="h-24 w-full">
                {t.kind === "gradient" ? (
                  <div className="h-full w-full" style={t.style} />
                ) : (
                  <div
                    className="h-full w-full bg-center bg-cover"
                    style={{ backgroundImage: `url(${t.imageUrl})` }}
                  />
                )}
              </div>
              <div className="px-3 py-2 text-sm text-slate-700 text-left">{t.name}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
