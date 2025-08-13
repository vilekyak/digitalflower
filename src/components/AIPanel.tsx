import type { CSSProperties } from "react";
import {
  LuPin,
  LuPinOff,
  LuTrash2,
  LuAlignLeft,
  LuAlignCenter,
  LuAlignRight,
  LuBold,
  LuItalic,
  LuUnderline,
} from "react-icons/lu";
import { FiEdit3 } from 'react-icons/fi'
import type { TextPreset } from "./TextPanel";
import { useState } from "react";
import { FONT_FAMILIES } from "../constants/fonts";

export type AITemplate = {
  id: string;
  name: string;
  background:
    | { kind: "gradient"; style: CSSProperties }
    | { kind: "image"; imageUrl: string };
  text: TextPreset;
};

export default function AIPanel({
  open,
  pinned,
  onPinToggle,
  onClose,
  templates,
  greetings,
  onUpdateTemplate,
  onUpdateGreeting,
  onDeleteGreeting,
  onChoose,
}: {
  open: boolean;
  pinned: boolean;
  onPinToggle: () => void;
  onClose: () => void;
  templates: AITemplate[];
  greetings: TextPreset[];
  onUpdateTemplate: (id: string, updates: Partial<TextPreset>) => void;
  onUpdateGreeting: (index: number, updates: Partial<TextPreset>) => void;
  onDeleteGreeting: (index: number) => void;
  onChoose: (choice: {
    background?:
      | { kind: "gradient"; style: CSSProperties }
      | { kind: "image"; imageUrl: string };
    text?: TextPreset;
  }) => void;
}) {
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [editingGreetingIndex, setEditingGreetingIndex] = useState<number | null>(null);

  if (!open) return null;

  // Toggle font style helpers
  const toggleBold = (fontStyle?: string) => {
    if (!fontStyle || fontStyle === "normal") return "bold";
    if (fontStyle === "bold") return "normal";
    if (fontStyle === "italic") return "bold italic";
    if (fontStyle === "bold italic") return "italic";
    return "bold";
  };

  const toggleItalic = (fontStyle?: string) => {
    if (!fontStyle || fontStyle === "normal") return "italic";
    if (fontStyle === "italic") return "normal";
    if (fontStyle === "bold") return "bold italic";
    if (fontStyle === "bold italic") return "bold";
    return "italic";
  };

  const toggleUnderline = (textDecoration?: string) => {
    return textDecoration === "underline" ? "" : "underline";
  };

  return (
    <div className="absolute left-20 top-0 h-full w-[360px] bg-white border-r border-slate-200 shadow-2xl z-40 flex flex-col">
      <div className="px-4 py-3 flex items-center justify-between border-b border-slate-200">
        <div className="font-semibold text-slate-800">
          AI Templates & Greetings
        </div>
        <div className="flex items-center gap-2">
          <button
            title={pinned ? "Unpin" : "Pin"}
            className="p-1 rounded hover:bg-white/10"
            onClick={onPinToggle}
          >
            <LuPin className={pinned ? "rotate-45" : ""} />
          </button>
          {!pinned && (
            <button
              title="Close"
              className="p-1 rounded hover:bg-white/10"
              onClick={onClose}
            >
              <LuPinOff />
            </button>
          )}
        </div>
      </div>

      <div className="p-3 space-y-4 max-h-[70vh] overflow-auto">
        {/* Templates */}
        <div>
          <div className="text-xs font-semibold text-slate-600 uppercase mb-2">
            Event Templates
          </div>
          <div className="grid grid-cols-2 gap-3">
            {templates.map((t) => (
              <div key={t.id} className="relative">
                <button
                  className="group relative aspect-[8/11] rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg w-full"
                  onClick={() =>
                    onChoose({ background: t.background, text: t.text })
                  }
                  title={`Use ${t.name}`}
                >
                  {/* Visual preview */}
                  <div
                    className="absolute inset-0"
                    style={
                      t.background.kind === "gradient"
                        ? t.background.style
                        : {
                            backgroundImage: `url(${t.background.imageUrl})`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                          }
                    }
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-black/30 text-white text-[10px] font-medium px-2 py-1">
                    {t.name}
                  </div>
                </button>

                {/* Edit button */}
                <button
                  className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-blue-600"
                  onClick={() =>
                    setEditingTemplateId(
                      editingTemplateId === t.id ? null : t.id
                    )
                  }
                  title="Edit text"
                >
                  <FiEdit3 size={12} />
                </button>

                {/* Template text editor */}
                {editingTemplateId === t.id && (
                  <div className="absolute top-8 left-0 right-0 bg-white border border-slate-200 rounded-lg shadow-lg p-3 z-50">
                    <div className="space-y-2">
                      {/* Text input */}
                      <div>
                        <label className="text-xs text-slate-600">Text</label>
                        <input
                          title="text"
                          type="text"
                          value={t.text.text}
                          onChange={(e) =>
                            onUpdateTemplate(t.id, { text: e.target.value })
                          }
                          className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                        />
                      </div>

                      {/* Font size */}
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <label className="text-xs text-slate-600">Size</label>
                          <input
                            title="size"
                            type="number"
                            value={t.text.fontSize}
                            onChange={(e) =>
                              onUpdateTemplate(t.id, {
                                fontSize: Number(e.target.value),
                              })
                            }
                            className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                            min="8"
                            max="200"
                          />
                        </div>

                        {/* Color */}
                        <div className="flex-1">
                          <label className="text-xs text-slate-600">Color</label>
                          <input
                            title="color"
                            type="color"
                            value={t.text.fill}
                            onChange={(e) =>
                              onUpdateTemplate(t.id, { fill: e.target.value })
                            }
                            className="w-full h-8 border border-slate-300 rounded"
                          />
                        </div>
                      </div>

                      {/* Alignment buttons */}
                      <div>
                        <label className="text-xs text-slate-600">Align</label>
                        <div className="flex gap-1 mt-1">
                          <button
                            title="align left"
                            onClick={() =>
                              onUpdateTemplate(t.id, { align: "left" })
                            }
                            className={`p-1 rounded ${
                              t.text.align === "left"
                                ? "bg-blue-500 text-white"
                                : "bg-slate-100"
                            }`}
                          >
                            <LuAlignLeft size={12} />
                          </button>
                          <button
                            title="align center"
                            onClick={() =>
                              onUpdateTemplate(t.id, { align: "center" })
                            }
                            className={`p-1 rounded ${
                              t.text.align === "center"
                                ? "bg-blue-500 text-white"
                                : "bg-slate-100"
                            }`}
                          >
                            <LuAlignCenter size={12} />
                          </button>
                          <button
                            title="align right"
                            onClick={() =>
                              onUpdateTemplate(t.id, { align: "right" })
                            }
                            className={`p-1 rounded ${
                              t.text.align === "right"
                                ? "bg-blue-500 text-white"
                                : "bg-slate-100"
                            }`}
                          >
                            <LuAlignRight size={12} />
                          </button>
                        </div>
                      </div>

                      {/* Font style buttons */}
                      <div>
                        <label className="text-xs text-slate-600">Style</label>
                        <div className="flex gap-1 mt-1">
                          <button
                            title="bold"
                            onClick={() =>
                              onUpdateTemplate(t.id, {
                                fontStyle: toggleBold(t.text.fontStyle),
                              })
                            }
                            className={`p-1 rounded ${
                              t.text.fontStyle?.includes("bold")
                                ? "bg-blue-500 text-white"
                                : "bg-slate-100"
                            }`}
                          >
                            <LuBold size={12} />
                          </button>
                          <button
                            title="italic"
                            onClick={() =>
                              onUpdateTemplate(t.id, {
                                fontStyle: toggleItalic(t.text.fontStyle),
                              })
                            }
                            className={`p-1 rounded ${
                              t.text.fontStyle?.includes("italic")
                                ? "bg-blue-500 text-white"
                                : "bg-slate-100"
                            }`}
                          >
                            <LuItalic size={12} />
                          </button>
                          <button
                            title="underline"
                            onClick={() =>
                              onUpdateTemplate(t.id, {
                                textDecoration: toggleUnderline(
                                  t.text.textDecoration
                                ),
                              })
                            }
                            className={`p-1 rounded ${
                              t.text.textDecoration === "underline"
                                ? "bg-blue-500 text-white"
                                : "bg-slate-100"
                            }`}
                          >
                            <LuUnderline size={12} />
                          </button>
                        </div>
                      </div>

                      {/* Font family */}
                      <div>
                        <label className="text-xs text-slate-600">Font</label>
                        <select
                          title="font"
                          value={t.text.fontFamily || "Inter"}
                          onChange={(e) =>
                            onUpdateTemplate(t.id, {
                              fontFamily: e.target.value,
                            })
                          }
                          className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                        >
                          {FONT_FAMILIES.map((font) => (
                            <option key={font.value} value={font.value}>
                              {font.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Greeting texts */}
        <div>
          <div className="text-xs font-semibold text-slate-600 uppercase mb-2">
            Greeting Texts
          </div>
          <div className="space-y-2">
            {greetings.map((g, i) => (
              <div key={i} className="relative">
                <button
                  className="w-full text-left px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50"
                  onClick={() => onChoose({ text: g })}
                  title="Add greeting text"
                >
                  <div className="text-sm text-slate-800">{g.text}</div>
                  <div className="text-[10px] text-slate-500">
                    {g.fontFamily} • {g.fontSize}px
                  </div>
                </button>

                {/* Action buttons */}
                <div className="absolute top-2 right-2 flex gap-1">
                  <button
                    className="w-5 h-5 bg-blue-500 text-white rounded flex items-center justify-center text-xs hover:bg-blue-600"
                    onClick={() =>
                      setEditingGreetingIndex(
                        editingGreetingIndex === i ? null : i
                      )
                    }
                    title="Edit"
                  >
                    <FiEdit3 size={10} />
                  </button>
                  <button
                    className="w-5 h-5 bg-red-500 text-white rounded flex items-center justify-center text-xs hover:bg-red-600"
                    onClick={() => onDeleteGreeting(i)}
                    title="Delete"
                  >
                    <LuTrash2 size={10} />
                  </button>
                </div>

                {/* Greeting text editor */}
                {editingGreetingIndex === i && (
                  <div className="absolute top-12 left-0 right-0 bg-white border border-slate-200 rounded-lg shadow-lg p-3 z-50">
                    <div className="space-y-2">
                      {/* Text input */}
                      <div>
                        <label className="text-xs text-slate-600">Text</label>
                        <textarea
                          title="text"
                          value={g.text}
                          onChange={(e) =>
                            onUpdateGreeting(i, { text: e.target.value })
                          }
                          className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                          rows={2}
                        />
                      </div>

                      {/* Font size and color */}
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <label className="text-xs text-slate-600">Size</label>
                          <input
                            title="size"
                            type="number"
                            value={g.fontSize}
                            onChange={(e) =>
                              onUpdateGreeting(i, {
                                fontSize: Number(e.target.value),
                              })
                            }
                            className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                            min="8"
                            max="200"
                          />
                        </div>

                        <div className="flex-1">
                          <label className="text-xs text-slate-600">Color</label>
                          <input
                            title="color"
                            type="color"
                            value={g.fill}
                            onChange={(e) =>
                              onUpdateGreeting(i, { fill: e.target.value })
                            }
                            className="w-full h-8 border border-slate-300 rounded"
                          />
                        </div>
                      </div>

                      {/* Alignment */}
                      <div>
                        <label className="text-xs text-slate-600">Align</label>
                        <div className="flex gap-1 mt-1">
                          <button
                            title="align left"
                            onClick={() =>
                              onUpdateGreeting(i, { align: "left" })
                            }
                            className={`p-1 rounded ${
                              g.align === "left"
                                ? "bg-blue-500 text-white"
                                : "bg-slate-100"
                            }`}
                          >
                            <LuAlignLeft size={12} />
                          </button>
                          <button
                            title="align center"
                            onClick={() =>
                              onUpdateGreeting(i, { align: "center" })
                            }
                            className={`p-1 rounded ${
                              g.align === "center"
                                ? "bg-blue-500 text-white"
                                : "bg-slate-100"
                            }`}
                          >
                            <LuAlignCenter size={12} />
                          </button>
                          <button
                            title="align right"
                            onClick={() =>
                              onUpdateGreeting(i, { align: "right" })
                            }
                            className={`p-1 rounded ${
                              g.align === "right"
                                ? "bg-blue-500 text-white"
                                : "bg-slate-100"
                            }`}
                          >
                            <LuAlignRight size={12} />
                          </button>
                        </div>
                      </div>

                      {/* Font style */}
                      <div>
                        <label className="text-xs text-slate-600">Style</label>
                        <div className="flex gap-1 mt-1">
                          <button
                            title="bold"
                            onClick={() =>
                              onUpdateGreeting(i, {
                                fontStyle: toggleBold(g.fontStyle),
                              })
                            }
                            className={`p-1 rounded ${
                              g.fontStyle?.includes("bold")
                                ? "bg-blue-500 text-white"
                                : "bg-slate-100"
                            }`}
                          >
                            <LuBold size={12} />
                          </button>
                          <button
                            title="italic"
                            onClick={() =>
                              onUpdateGreeting(i, {
                                fontStyle: toggleItalic(g.fontStyle),
                              })
                            }
                            className={`p-1 rounded ${
                              g.fontStyle?.includes("italic")
                                ? "bg-blue-500 text-white"
                                : "bg-slate-100"
                            }`}
                          >
                            <LuItalic size={12} />
                          </button>
                          <button
                            title="underline"
                            onClick={() =>
                              onUpdateGreeting(i, {
                                textDecoration: toggleUnderline(
                                  g.textDecoration
                                ),
                              })
                            }
                            className={`p-1 rounded ${
                              g.textDecoration === "underline"
                                ? "bg-blue-500 text-white"
                                : "bg-slate-100"
                            }`}
                          >
                            <LuUnderline size={12} />
                          </button>
                        </div>
                      </div>

                      {/* Font family */}
                      <div>
                        <label className="text-xs text-slate-600">Font</label>
                        <select
                          title="font"
                          value={g.fontFamily || "Inter"}
                          onChange={(e) =>
                            onUpdateGreeting(i, {
                              fontFamily: e.target.value,
                            })
                          }
                          className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                        >
                          {FONT_FAMILIES.map((font) => (
                            <option key={font.value} value={font.value}>
                              {font.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}