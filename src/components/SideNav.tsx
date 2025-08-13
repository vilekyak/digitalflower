import {
  LuPanelsTopLeft,
  LuImage,
  LuType,
  LuShapes,
  LuSparkles,
  LuPencil,
  LuSettings,
} from "react-icons/lu";

export type Tool = "select" | "draw" | "text" | "rect" | "shape";

export default function SideNav({
  tool,
  onPick,
  onDesignHover,
  onDesignLeave,
  onDesignClick,
  onImageHover,
  onImageLeave,
  onImageClick,
  onTextHover,
  onTextLeave,
  onTextClick,
  onShapesHover,
  onShapesLeave,
  onShapesClick,
  onDrawHover,
  onDrawLeave,
  onDrawClick,
  onAIHover,
  onAILeave,
  onAIClick,
  onSettingsHover, onSettingsLeave, onSettingsClick,
}: {
  tool: Tool;
  onPick: (t: Tool) => void;
  onDesignHover: () => void;
  onDesignLeave: () => void;
  onDesignClick: () => void;
  onImageHover: () => void;
  onImageLeave: () => void;
  onImageClick: () => void;
  onTextHover: () => void;
  onTextLeave: () => void;
  onTextClick: () => void;
  onShapesHover: () => void;
  onShapesLeave: () => void;
  onShapesClick: () => void;
  onDrawHover: () => void;
  onDrawLeave: () => void;
  onDrawClick: () => void;
  onAIHover: () => void;
  onAILeave: () => void;
  onAIClick: () => void;
  onSettingsHover: () => void; onSettingsLeave: () => void; onSettingsClick: () => void;
}) {
  const items = [
    { label: "Design", icon: <LuPanelsTopLeft /> },
    { label: "Image", icon: <LuImage /> },
    { label: "Text", icon: <LuType />, tool: "text" as Tool },
    { label: "Shapes", icon: <LuShapes />, tool: "shape" as Tool },
    { label: "AI", icon: <LuSparkles /> },
    { label: "Draw", icon: <LuPencil />, tool: "draw" as Tool },
    { label: "Settings", icon: <LuSettings /> },
  ];

  return (
    <aside className="w-20 bg-gradient-to-b from-slate-100 to-slate-50 border-r border-slate-200 py-4 flex flex-col items-center gap-3 shadow-sm relative">
      {items.map((it) => {
        const isDesign = it.label === "Design";
        const isImage = it.label === "Image";
        const isText = it.label === "Text";
        const isShapes = it.label === "Shapes";
        const isDraw = it.label === "Draw";
        const isAI = it.label === "AI";
        const active = it.tool && it.tool === tool;
        const isSettings = it.label === "Settings";

        return (
          <button
            key={it.label}
            className={`w-14 h-14 flex flex-col items-center justify-center rounded-xl transition-all duration-300 group relative ${
              active
                ? "bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/25 scale-105"
                : "text-slate-600 hover:bg-white hover:shadow-lg hover:scale-105 hover:text-slate-800"
            }`}
            title={it.label}
            onMouseEnter={() => {
              if (isDesign) onDesignHover();
              if (isImage) onImageHover();
              if (isText) onTextHover();
              if (isShapes) onShapesHover();
              if (isDraw) onDrawHover();
              if (isAI) onAIHover();
              if (isSettings) onSettingsHover();
            }}
            onMouseLeave={() => {
              if (isDesign) onDesignLeave();
              if (isImage) onImageLeave();
              if (isText) onTextLeave();
              if (isShapes) onShapesLeave();
              if (isDraw) onDrawLeave();
              if (isAI) onAILeave();
              if (isSettings) onSettingsLeave();
            }}
            onClick={() => {
              if (isDesign) return onDesignClick();
              if (isImage) return onImageClick();
              if (isText) return onTextClick();
              if (isShapes) return onShapesClick();
              if (isDraw) return onDrawClick();
              if (isAI) return onAIClick();
              if (it.tool) return onPick(it.tool);
              if (isSettings) return onSettingsClick();
            }}
          >
            <div
              className={`text-xl mb-0.5 ${active ? "animate-pulse" : ""}`}
            >
              {it.icon}
            </div>
            <div className="text-[9px] font-medium leading-none">
              {it.label}
            </div>
          </button>
        );
      })}
    </aside>
  );
}
