// components/SettingsPanel.tsx
import { LuPin, LuPinOff, LuX, LuCreditCard } from "react-icons/lu";

export default function SettingsPanel({
  open,
  pinned,
  onPinToggle,
  onClose,
  onOpenPricing,
}: {
  open: boolean;
  pinned: boolean;
  onPinToggle: () => void;
  onClose: () => void;
  onOpenPricing: () => void;
}) {
  if (!open) return null;
  return (
   <div className="absolute left-20 top-0 h-full w-[360px] bg-white border-r border-slate-200 shadow-2xl z-40 flex flex-col">
      <div className="flex items-center justify-between px-3 py-2 border-b">
        <div className="text-sm font-semibold text-slate-700">Settings</div>
        <div className="flex items-center gap-1">
          <button
            className="p-1.5 rounded-lg hover:bg-slate-100"
            onClick={onPinToggle}
            title={pinned ? "Unpin" : "Pin"}
          >
            {pinned ? <LuPinOff /> : <LuPin />}
          </button>
          <button className="p-1.5 rounded-lg hover:bg-slate-100" onClick={onClose} title="Close">
            <LuX />
          </button>
        </div>
      </div>

      <div className="p-2">
        <button
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50"
          onClick={onOpenPricing}
        >
          <LuCreditCard className="text-slate-600" />
          <span className="text-sm text-slate-800">Pricing</span>
        </button>
      </div>
    </div>
  );
}
