import { LuPin, LuPinOff, LuType, LuTrash2 } from "react-icons/lu";

const FONT_FAMILIES = [
  "Inter, ui-sans-serif, system-ui",
  "Arial, Helvetica, sans-serif",
  "Georgia, serif",
  "'Times New Roman', Times, serif",
  "'Courier New', Courier, monospace",
];

export type TextPreset = {
  text: string;
  fontSize: number;
  fill: string;
  fontFamily?: string;
  align?: "left" | "center" | "right";
  fontStyle?: "normal" | "bold" | "italic" | "bold italic";
  textDecoration?: "" | "underline";
};

export type SelectedTextState = (TextPreset & { id: string }) | null;
export default function TextPanel({
  open,
  pinned,
  onPinToggle,
  onClose,
  onAddText, // add a text item with preset (user will click canvas to place)
  onApplySelected, // patch selected text by id
  selected, // currently selected text (if any)
}: {
  open: boolean;
  pinned: boolean;
  onPinToggle: () => void;
  onClose: () => void;
  onAddText: (preset: TextPreset) => void;
  onApplySelected: (
    patch: Partial<SelectedTextState> & { id?: string; delete?: boolean }
  ) => void;
  selected: SelectedTextState;
}) {
  if (!open) return null;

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
          <LuType /> Text
        </div>
        <button
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
          title={pinned ? "Unpin" : "Pin"}
          onClick={onPinToggle}
        >
          {pinned ? <LuPin /> : <LuPinOff />}
        </button>
      </div>

      {/* Add text actions */}
      <div className="p-4 space-y-4 overflow-y-auto">
        <button
          className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 text-white hover:bg-violet-700 transition"
          onClick={() =>
            onAddText({ text: "Add your text", fontSize: 24, fill: "#1e293b" })
          }
        >
          Add a text box
        </button>

        <div className="text-xs font-medium text-slate-500 uppercase">
          Default text styles
        </div>
        <div className="space-y-3">
          <button
            className="w-full text-left rounded-xl border border-slate-200 hover:border-violet-500 hover:shadow px-4 py-3"
            onClick={() =>
              onAddText({
                text: "Add a heading",
                fontSize: 48,
                fill: "#0f172a",
                fontFamily: "Inter, ui-sans-serif, system-ui",
              })
            }
          >
            <div className="text-[28px] font-semibold">Add a heading</div>
          </button>

          <button
            className="w-full text-left rounded-xl border border-slate-200 hover:border-violet-500 hover:shadow px-4 py-3"
            onClick={() =>
              onAddText({
                text: "Add a subheading",
                fontSize: 32,
                fill: "#0f172a",
              })
            }
          >
            <div className="text-xl font-semibold">Add a subheading</div>
          </button>

          <button
            className="w-full text-left rounded-xl border border-slate-200 hover:border-violet-500 hover:shadow px-4 py-3"
            onClick={() =>
              onAddText({
                text: "Add a little bit of body text",
                fontSize: 18,
                fill: "#334155",
              })
            }
          >
            <div className="text-sm">Add a little bit of body text</div>
          </button>
        </div>

        {/* Selected text properties */}
        {/* Selected text properties */}
        <div className="pt-2">
          <div className="text-xs font-medium text-slate-500 uppercase mb-2">
            Selected text
          </div>

          {!selected ? (
            <div className="text-sm text-slate-500">
              Select a text box on the canvas to edit its properties.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Font size
                  </label>
                  <input
                    title="Text font size"
                    type="number"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300"
                    value={selected.fontSize}
                    onChange={(e) =>
                      onApplySelected({
                        id: selected.id,
                        fontSize: Math.max(8, Number(e.target.value || 0)),
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Color
                  </label>
                  <input
                    title="Text color"
                    type="color"
                    className="w-full h-10 px-1 rounded-lg border border-slate-300"
                    value={selected.fill || "#000000"}
                    onChange={(e) =>
                      onApplySelected({ id: selected.id, fill: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Font family
                </label>
                <select
                  title="Font family"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300"
                  value={selected.fontFamily || FONT_FAMILIES[0]}
                  onChange={(e) =>
                    onApplySelected({
                      id: selected.id,
                      fontFamily: e.target.value,
                    })
                  }
                >
                  {FONT_FAMILIES.map((f) => (
                    <option key={f} value={f}>
                      {f.split(",")[0].replaceAll("'", "")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Align
                </label>
                <div className="flex gap-2">
                  {(["left", "center", "right"] as const).map((a) => (
                    <button
                      key={a}
                      className={`px-3 py-2 rounded-lg border text-sm ${
                        selected.align === a
                          ? "border-violet-500 text-violet-700 bg-violet-50"
                          : "border-slate-300 text-slate-700 hover:bg-slate-50"
                      }`}
                      onClick={() =>
                        onApplySelected({ id: selected.id, align: a })
                      }
                    >
                      {a}
                    </button>
                  ))}
                </div>
                <div className="flex justify-end">
                <button
                  title="Delete this text"
                  className="flex items-center gap-1 px-3 py-2 rounded-lg border border-red-400 text-red-600 hover:bg-red-50 text-sm"
                  onClick={() =>
                    selected &&
                    onApplySelected({ id: selected.id, delete: true })
                  }
                >
                  <LuTrash2 /> Delete
                </button>
              </div>
              </div>
           

              {/* NEW: Style buttons */}
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Style
                </label>
                <div className="flex gap-2">
                  {/* Bold */}
                  <button
                    title="Bold"
                    className={`px-3 py-2 rounded-lg border text-sm font-semibold ${
                      selected.fontStyle?.includes("bold")
                        ? "border-violet-500 text-violet-700 bg-violet-50"
                        : "border-slate-300 text-slate-700 hover:bg-slate-50"
                    }`}
                    onClick={() => {
                      const currentStyle = selected.fontStyle || "normal";
                      const hasBold = currentStyle.includes("bold");
                      const hasItalic = currentStyle.includes("italic");

                      let newStyle:
                        | "normal"
                        | "bold"
                        | "italic"
                        | "bold italic";
                      if (hasBold) {
                        newStyle = hasItalic ? "italic" : "normal";
                      } else {
                        newStyle = hasItalic ? "bold italic" : "bold";
                      }

                      onApplySelected({
                        id: selected.id,
                        fontStyle: newStyle,
                      });
                    }}
                  >
                    B
                  </button>

                  {/* Italic */}
                  <button
                    title="Italic"
                    className={`px-3 py-2 rounded-lg border text-sm italic ${
                      selected.fontStyle?.includes("italic")
                        ? "border-violet-500 text-violet-700 bg-violet-50"
                        : "border-slate-300 text-slate-700 hover:bg-slate-50"
                    }`}
                    onClick={() => {
                      const currentStyle = selected.fontStyle || "normal";
                      const hasBold = currentStyle.includes("bold");
                      const hasItalic = currentStyle.includes("italic");

                      let newStyle:
                        | "normal"
                        | "bold"
                        | "italic"
                        | "bold italic";
                      if (hasItalic) {
                        newStyle = hasBold ? "bold" : "normal";
                      } else {
                        newStyle = hasBold ? "bold italic" : "italic";
                      }

                      onApplySelected({
                        id: selected.id,
                        fontStyle: newStyle,
                      });
                    }}
                  >
                    I
                  </button>

                  {/* Underline */}
                  <button
                    title="Underline"
                    className={`px-3 py-2 rounded-lg border text-sm underline ${
                      selected.textDecoration === "underline"
                        ? "border-violet-500 text-violet-700 bg-violet-50"
                        : "border-slate-300 text-slate-700 hover:bg-slate-50"
                    }`}
                    onClick={() =>
                      onApplySelected({
                        id: selected.id,
                        textDecoration:
                          selected.textDecoration === "underline"
                            ? ""
                            : "underline",
                      })
                    }
                  >
                    U
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
