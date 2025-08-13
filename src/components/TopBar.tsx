import {
  // LuDownload,
  // LuRedo2,
  LuSparkles,
  // LuUndo2,
  LuZoomIn,
  LuZoomOut,
  LuMaximize2,
  // LuSave,
} from "react-icons/lu";

export default function TopBar({
  zoom,
  setZoom,
  // onUndo,
  // onRedo,
  // onExport,
  // onSave,
  onFullScreen,
  // canUndo = false, // Add this
  // canRedo = false,
}: {
  zoom: number;
  setZoom: (n: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onExport: () => void;
  onSave: () => void;
  onFullScreen: () => void;
  canUndo?: boolean; // Add this
  canRedo?: boolean;
}) {
  const clamp = (v: number) => Math.min(400, Math.max(10, v));

  return (
    <header className="h-16 bg-gradient-to-r from-[#2575fc] to-[#6a11cb] flex items-center justify-between px-6 shadow-lg">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-r from-[#4facfe] to-[#8e2de2] rounded-lg flex items-center justify-center">
          <LuSparkles className="text-white text-lg" />
        </div>
        <span className="font-bold text-xl text-white tracking-tight">
          Digital Flower
        </span>
      </div>

      <div className="flex items-center gap-1 bg-slate-800/50 rounded-lg p-1 backdrop-blur-sm mr-24">
        {/* <IconBtn
          title="Undo (Ctrl+Z)"
          onClick={onUndo}
          disabled={!canUndo} // Add this
        >
          <LuUndo2 />
        </IconBtn>
        <IconBtn
          title="Redo (Ctrl+Y)"
          onClick={onRedo}
          disabled={!canRedo} // Add this
        >
          <LuRedo2 />
        </IconBtn> */}

        <div className="mx-2 w-px h-6 bg-slate-600" />

        <IconBtn title="Zoom out" onClick={() => setZoom(clamp(zoom - 10))}>
          <LuZoomOut />
        </IconBtn>
        <div className="px-3 py-2 min-w-[60px] text-center text-sm font-medium text-slate-300 bg-slate-700/50 rounded">
          {zoom}%
        </div>
        <IconBtn title="Zoom in" onClick={() => setZoom(clamp(zoom + 10))}>
          <LuZoomIn />
        </IconBtn>

        <div className="mx-2 w-px h-6 bg-slate-600" />

        {/* <IconBtn title="Save" onClick={onSave}>
          <LuSave />
        </IconBtn>
        <IconBtn title="Export" onClick={onExport}>
          <LuDownload />
        </IconBtn> */}
        <IconBtn title="Fullscreen" onClick={onFullScreen}>
          <LuMaximize2 />
        </IconBtn>
      </div>

      <div className="flex items-center gap-2">
        <div className="w-2 h-2  rounded-full animate-pulse">{}</div>
        <span className="text-sm text-slate-300 font-medium">{}</span>
      </div>
    </header>
  );
}

function IconBtn({
  children,
  onClick,
  title,
  disabled = false,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  title?: string;
  disabled?: boolean;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${
        disabled
          ? "text-slate-600 cursor-not-allowed"
          : "text-slate-400 hover:text-white hover:bg-slate-700/50 active:bg-slate-600/50"
      }`}
    >
      <div className="text-[18px]">{children}</div>
    </button>
  );
}
