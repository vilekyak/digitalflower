import { useRef, useState, useEffect } from "react";
import { nanoid } from "nanoid";
import SideNav, { type Tool } from "./components/SideNav";
import TopBar from "./components/TopBar";
import CanvasBoard, {
  type IText,
  type ShapePreset,
} from "./components/CanvasBoard";
import PagesBar from "./components/PagesBar";
import DesignPanel from "./components/DesignPanel";
import type { BackgroundTemplate } from "./types";
import ImagePanel from "./components/ImagePanel";
import DrawPanel from "./components/DrawPanel";
import TextPanel, {
  type SelectedTextState,
  type TextPreset,
} from "./components/TextPanel";
import ShapesPanel from "./components/ShapesPanel";
import tpl1 from "./assets/tpl1.png";
import tpl2 from "./assets/tpl2.png";
import tpl3 from "./assets/tpl3.png";
import tpl4 from "./assets/tpl4.png";
import tpl5 from "./assets/tpl5.png";
import tpl6 from "./assets/tpl6.png";
import jsPDF from "jspdf";
import type Konva from "konva";
import AIPanel, { type AITemplate } from "./components/AIPanel";
import SettingsPanel from "./components/SettingsPanel";
import PricingModal, { type Plan } from "./components/PricingModal";
import ImageEditor from "./components/ImageEditor";
type Bg = { style?: React.CSSProperties; imageUrl?: string };
type Page = { id: string };

export default function App() {
  const [zoom, setZoom] = useState(100);
  /** PAGE STATE */
  const [pageList, setPageList] = useState<Page[]>([{ id: nanoid() }]);
  const [activePage, setActivePage] = useState(0);
  // const [itemsToDelete, setItemsToDelete] = useState<string | null>(null);
  /** Per-page background + images placed on the canvas */
  const [backgrounds, setBackgrounds] = useState<Bg[]>([{}]);
  const [canvasImagesPerPage, setCanvasImagesPerPage] = useState<string[][]>([
    [],
  ]);
  const [imageEditorOpen, setImageEditorOpen] = useState(false);
  const [editingImageUrl, setEditingImageUrl] = useState<string>("");
  const handleEditImage = (imageUrl: string) => {
    setEditingImageUrl(imageUrl);
    setImageEditorOpen(true);
  };
  const [deleteImageId, setDeleteImageId] = useState<string | null>(null);

  // 4. Add this function to handle saving edited images:
  const handleSaveEditedImage = (editedImageUrl: string) => {
    // Add the edited image to your library
    const nextLib = [editedImageUrl, ...library].slice(0, 60);
    setLibrary(nextLib);
    localStorage.setItem("img-lib", JSON.stringify(nextLib));

    // Also add to current page's canvas
    setCanvasImagesPerPage((prev) => {
      const next = prev.map((arr) => [...arr]);
      next[activePage].push(editedImageUrl);
      return next;
    });
  };
  /** Tools & flyouts */
  const [tool, setTool] = useState<Tool>("select");
  const [imageOpen, setImageOpen] = useState(false);
  const [imagePinned, setImagePinned] = useState(false);
  const [drawOpen, setDrawOpen] = useState(false);
  const [drawPinned, setDrawPinned] = useState(false);
  const [designOpen, setDesignOpen] = useState(false);
  const [designPinned, setDesignPinned] = useState(false);
  const [textOpen, setTextOpen] = useState(false);
  const [textPinned, setTextPinned] = useState(false);
  const [shapesOpen, setShapesOpen] = useState(false);
  const [shapesPinned, setShapesPinned] = useState(false);
  const [deleteTextId, setDeleteTextId] = useState<string | null>(null);
  const [deleteShapeId, setDeleteShapeId] = useState<string | null>(null);
  const [shapeColorUpdate, setShapeColorUpdate] = useState<{
    id: string;
    color: string;
    version: number;
  } | null>(null);
  const [shapeColorVersion, setShapeColorVersion] = useState(0);
  /** Draw settings */
  const [drawSettings, setDrawSettings] = useState<{
    tool: "pen" | "highlighter" | "pencil" | "eraser";
    color?: string;
  }>({ tool: "pen", color: "#3b82f6" });

  /** Text & shape state */
  const [textPreset] = useState<Partial<TextPreset>>({});
  const [selectedText, setSelectedText] = useState<SelectedTextState>(null);
  const [textUpdate, setTextUpdate] = useState<{
    id: string;
    patch: Partial<IText>;
    version: number;
  } | null>(null);
  const [textUpdateVersion, setTextUpdateVersion] = useState(0);
  const [pendingTextAdd, setPendingTextAdd] = useState<(TextPreset & { greetingIndex?: number }) | null>(null);
  const [deleteImageByUrl, setDeleteImageByUrl] = useState<string | null>(null);
  const [selectedShape, setSelectedShape] = useState<{
    id: string;
    fill?: string;
  } | null>(null);
  const [shapePreset, setShapePreset] = useState<ShapePreset | null>(null);
  const [selectedStroke, setSelectedStroke] = useState<{
    id: string;
    color?: string;
  } | null>(null);
  /** Image library (global, not per-page) */
  const [library, setLibrary] = useState<string[]>(() =>
    JSON.parse(localStorage.getItem("img-lib") || "[]")
  );
  const handleDeleteFromLibrary = (urlToDelete: string) => {
    const nextLib = library.filter((url) => url !== urlToDelete);
    setLibrary(nextLib);
    localStorage.setItem("img-lib", JSON.stringify(nextLib));

    // Remove from all canvas pages
    setCanvasImagesPerPage((prev) =>
      prev.map((pageImages) => pageImages.filter((url) => url !== urlToDelete))
    );

    // NEW: Trigger deletion of canvas items with this src
    setDeleteImageByUrl(urlToDelete);
  };
  /** Grid view */
  const [gridOpen, setGridOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiPinned, setAiPinned] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsPinned, setSettingsPinned] = useState(false);
  const [pricingOpen, setPricingOpen] = useState(false);
  const [activePlan, setActivePlan] = useState<Plan | null>(null);

  // daily AI usage tracking
  const [aiClicksToday, setAiClicksToday] = useState(0);
  const [greetingToCanvasMap, setGreetingToCanvasMap] = useState<
    Map<number, string[]>
  >(new Map());
  const DAILY_LIMIT = 20; // ← choose your cap for Pro users
  const todayKey = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("ai-usage") || "null");
    if (saved && saved.date === todayKey) {
      setAiClicksToday(saved.count || 0);
    } else {
      localStorage.setItem(
        "ai-usage",
        JSON.stringify({ date: todayKey, count: 0 })
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const bumpAiUsage = () => {
    const next = aiClicksToday + 1;
    setAiClicksToday(next);
    localStorage.setItem(
      "ai-usage",
      JSON.stringify({ date: todayKey, count: next })
    );
  };
  const aiUsagePolicy: "unlimited" | "limited" | "free" =
    activePlan === "max"
      ? "unlimited"
      : activePlan === "pro"
      ? "limited"
      : "free";

  const canvasWrapRef = useRef<HTMLDivElement>(null);

  // --- Basic actions ---
  const handleUndo = () => console.log("Undo clicked");
  const handleRedo = () => console.log("Redo clicked");

  const handleFullScreen = () => {
    const el = canvasWrapRef.current;
    if (!el) return;
    if (!document.fullscreenElement) el.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  };
  const handleDeleteSelectedImage = () => {
    if (selectedShape && selectedShape.id) {
      setDeleteImageId(selectedShape.id);
      setSelectedShape(null);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        handleDeleteSelectedImage();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedShape]);
  // === TEMPLATE DATA ===
  const templates: BackgroundTemplate[] = [
    { id: "img-1", name: "Template 1", kind: "image", imageUrl: tpl1 },
    { id: "img-2", name: "Template 2", kind: "image", imageUrl: tpl2 },
    { id: "img-3", name: "Template 3", kind: "image", imageUrl: tpl3 },
    { id: "img-4", name: "Template 4", kind: "image", imageUrl: tpl4 },
    { id: "img-5", name: "Template 5", kind: "image", imageUrl: tpl5 },
    { id: "img-6", name: "Template 6", kind: "image", imageUrl: tpl6 },
    {
      id: "gradient-sunset",
      name: "Sunset Gradient",
      kind: "gradient",
      style: {
        background:
          "linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%)",
      },
    },
    {
      id: "gradient-ocean",
      name: "Ocean Blue",
      kind: "gradient",
      style: {
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      },
    },
    {
      id: "gradient-forest",
      name: "Forest Green",
      kind: "gradient",
      style: {
        background: "linear-gradient(135deg, #134e5e 0%, #71b280 100%)",
      },
    },
    {
      id: "gradient-purple",
      name: "Purple Dream",
      kind: "gradient",
      style: {
        background: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
      },
    },
    {
      id: "pattern-dots",
      name: "Polka Dots",
      kind: "gradient",
      style: {
        backgroundColor: "#f0f0f0",
        backgroundImage: "radial-gradient(circle, #333 1px, transparent 1px)",
        backgroundSize: "20px 20px",
      },
    },
    {
      id: "solid-white",
      name: "Clean White",
      kind: "gradient",
      style: { background: "#ffffff" },
    },
  ];

  /** Apply template to ONLY the active page */
  const applyTemplate = (tpl: BackgroundTemplate) => {
    setBackgrounds((prev) => {
      const next = [...prev];
      next[activePage] =
        tpl.kind === "gradient"
          ? { style: tpl.style, imageUrl: undefined }
          : { style: undefined, imageUrl: tpl.imageUrl };
      return next;
    });
  };
  const [aiTemplates, setAiTemplates] = useState<AITemplate[]>([
    {
      id: "birthday",
      name: "Happy Birthday",
      background: {
        kind: "gradient",
        style: {
          background:
            "linear-gradient(135deg, #ff9a9e 0%, #fad0c4 40%, #fbc2eb 70%, #a18cd1 100%)",
          backgroundBlendMode: "overlay",
        },
      },
      text: {
        text: "Happy Birthday! 🎉",
        fontSize: 50,
        fill: "#fff8f0",
        align: "center",
        fontFamily: "Pacifico",
      },
    },
    {
      id: "anniversary",
      name: "Wedding Anniversary",
      background: {
        kind: "gradient",
        style: {
          background:
            "linear-gradient(135deg, #f6d365 0%, #fda085 50%, #fbc2eb 100%)",
        },
      },
      text: {
        text: "Happy Anniversary 💕",
        fontSize: 46,
        fill: "#ffffff",
        align: "center",
        fontFamily: "Playfair Display",
      },
    },
    {
      id: "graduation",
      name: "Graduation",
      background: {
        kind: "gradient",
        style: {
          background:
            "linear-gradient(135deg, #00c6ff 0%, #0072ff 50%, #004e92 100%)",
        },
      },
      text: {
        text: "Congrats, Graduate! 🎓",
        fontSize: 48,
        fill: "#ffffff",
        align: "center",
        fontFamily: "Montserrat",
      },
    },
    {
      id: "newyear",
      name: "New Year",
      background: {
        kind: "gradient",
        style: {
          background:
            "linear-gradient(135deg, #f7971e 0%, #ffd200 40%, #f6d365 100%)",
        },
      },
      text: {
        text: "Happy New Year ✨",
        fontSize: 48,
        fill: "#1f2937",
        align: "center",
        fontFamily: "Poppins",
      },
    },
  ]);

  const [aiGreetings, setAiGreetings] = useState<TextPreset[]>([
    {
      text: "Wishing you a day filled with joy!",
      fontSize: 28,
      fill: "#1f2937",
      fontFamily: "Inter",
      align: "left",
    },
    {
      text: "With love and warm wishes 💖",
      fontSize: 26,
      fill: "#374151",
      fontFamily: "Inter",
      align: "left",
    },
    {
      text: "Many happy returns of the day!",
      fontSize: 30,
      fill: "#111827",
      fontFamily: "Inter",
      align: "left",
    },
    {
      text: "Cheers to your special milestone 🥂",
      fontSize: 28,
      fill: "#ffffff",
      fontFamily: "Inter",
      align: "left",
    },
  ]);

  // Add these handler functions before your return statement:

  const handleUpdateTemplate = (id: string, updates: Partial<TextPreset>) => {
    setAiTemplates((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, text: { ...t.text, ...updates } } : t
      )
    );
  };

  const [deleteTextIds, setDeleteTextIds] = useState<string[]>([]);
  const handleDeleteGreeting = (index: number) => {
    // First, delete all canvas text items that correspond to this greeting
    const canvasTextIds = greetingToCanvasMap.get(index);
    if (canvasTextIds && canvasTextIds.length > 0) {
      // Delete all canvas text items at once
      setDeleteTextIds(canvasTextIds);
      
      // Remove this greeting's mapping
      setGreetingToCanvasMap((prev) => {
        const newMap = new Map(prev);
        newMap.delete(index);
        
        // Update indices for greetings that come after the deleted one
        // Since we're removing an item, all subsequent indices need to shift down by 1
        const updatedMap = new Map();
        newMap.forEach((textIds, greetingIndex) => {
          if (greetingIndex > index) {
            // Shift the index down by 1
            updatedMap.set(greetingIndex - 1, textIds);
          } else {
            // Keep the same index
            updatedMap.set(greetingIndex, textIds);
          }
        });
        
        return updatedMap;
      });
    }
    
    // Then remove the greeting from the AI panel
    setAiGreetings((prev) => prev.filter((_, i) => i !== index));
  };
  /** Add text preset to active page */
  const handleAddText = (preset: TextPreset, greetingIndex?: number) => {
    const textWithIndex = { ...preset, greetingIndex };
    setPendingTextAdd(textWithIndex);
  };
  const handleUpdateGreeting = (
    index: number,
    updates: Partial<TextPreset>
  ) => {
    // Update the greeting in the AI panel
    setAiGreetings((prev) =>
      prev.map((g, i) => (i === index ? { ...g, ...updates } : g))
    );
    
    // Update corresponding canvas text items
    const canvasTextIds = greetingToCanvasMap.get(index);
    if (canvasTextIds && canvasTextIds.length > 0) {
      canvasTextIds.forEach(textId => {
        setTextUpdate({
          id: textId,
          patch: updates,
          version: textUpdateVersion + 1,
        });
        setTextUpdateVersion((v) => v + 1);
      });
    }
  };

  // Add this function to track when a greeting text is added to canvas
  const handleTextAddedToCanvas = (textId: string, greetingIndex?: number) => {
    if (greetingIndex !== undefined) {
      setGreetingToCanvasMap((prev) => {
        const newMap = new Map(prev);
        const existingIds = newMap.get(greetingIndex) || [];
        newMap.set(greetingIndex, [...existingIds, textId]);
        return newMap;
      });
    }
  };

  // Update your AI panel's onChoose handler
  const handleAIChoose = (choice: {
    background?:
      | { kind: "gradient"; style: React.CSSProperties }
      | { kind: "image"; imageUrl: string };
    text?: TextPreset;
  }) => {
    if (choice.background) {
      if (choice.background.kind === "gradient") {
        applyTemplate({
          id: "ai-bg",
          name: "AI Template",
          kind: "gradient",
          style: choice.background.style,
        });
      } else if (choice.background.kind === "image") {
        applyTemplate({
          id: "ai-img",
          name: "AI Template",
          kind: "image",
          imageUrl: choice.background.imageUrl,
        });
      }
    }
    if (choice.text) {
      // Find the greeting index
      const greetingIndex = aiGreetings.findIndex(
        (g) =>
          g.text === choice.text!.text &&
          g.fontSize === choice.text!.fontSize &&
          g.fill === choice.text!.fill
      );
      handleAddText(
        choice.text,
        greetingIndex >= 0 ? greetingIndex : undefined
      );
    }
  };
  /** Add shape preset to active page */
  const handleAddShape = (preset: ShapePreset) => {
    setShapePreset(preset);
    setTool("shape");
  };

  /** Update selected text properties */
  const handleApplySelectedText = (
    patch: Partial<SelectedTextState> & { id?: string; delete?: boolean }
  ) => {
    if (!selectedText) return;
    const id = patch.id || selectedText.id;

    if (patch.delete) {
      setDeleteTextId(id);
      setSelectedText(null);
      return;
    }

    const cleanPatch: Partial<IText> = {};
    if (patch.fontSize !== undefined) cleanPatch.fontSize = patch.fontSize;
    if (patch.fill !== undefined) cleanPatch.fill = patch.fill;
    if (patch.fontFamily !== undefined)
      cleanPatch.fontFamily = patch.fontFamily;
    if (patch.align !== undefined) cleanPatch.align = patch.align;
    if (patch.text !== undefined) cleanPatch.text = patch.text;
    if (patch.fontStyle !== undefined) cleanPatch.fontStyle = patch.fontStyle;
    if (patch.textDecoration !== undefined)
      cleanPatch.textDecoration = patch.textDecoration;

    setTextUpdate({ id, patch: cleanPatch, version: textUpdateVersion + 1 });
    setTextUpdateVersion((v) => v + 1);
    setSelectedText((cur) => (cur ? { ...cur, ...patch, id } : cur));
  };

  /** Global image library upload; auto-add to ACTIVE page */
  const handleUploadImages = async (files: FileList) => {
    const toDataURL = (f: File) =>
      new Promise<string>((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(String(r.result));
        r.onerror = rej;
        r.readAsDataURL(f);
      });

    const list = await Promise.all([...files].map(toDataURL));
    const nextLib = [...list, ...library].slice(0, 60);
    setLibrary(nextLib);
    localStorage.setItem("img-lib", JSON.stringify(nextLib));

    // Add uploaded images to the active page's canvas
    setCanvasImagesPerPage((prev) => {
      const next = prev.map((arr) => [...arr]);
      next[activePage].push(...list);
      return next;
    });
  };

  /** Add an existing library image to ACTIVE page */
  const addToCanvas = (url: string) =>
    setCanvasImagesPerPage((prev) => {
      const next = prev.map((arr) => [...arr]);
      next[activePage].push(url);
      return next;
    });

  /** ADD PAGE: creates a new CanvasBoard and switches to it */
  const handleAddPage = () => {
    setPageList((prev) => [...prev, { id: nanoid() }]);
    setBackgrounds((prev) => [...prev, {}]);
    setCanvasImagesPerPage((prev) => [...prev, []]);
    // switch to the new page
    setActivePage(pageList.length);
  };
  const canvasRefs = useRef<(Konva.Stage | null)[]>([]);
  const handleExportPDF = () => {
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "px",
      format: [800, 1131], // matches your A4W, A4H ratio
    });

    pageList.forEach((_, i) => {
      const stage = canvasRefs.current[i];
      if (!stage) return;

      const dataURL = stage.toDataURL({ pixelRatio: 2 });
      if (i > 0) pdf.addPage();
      pdf.addImage(dataURL, "PNG", 0, 0, 800, 1131);
    });

    pdf.save("canva_pages.pdf");
  };
  // const handleTextDeleted = () => {
  //   setDeleteTextId(null);
  // };
  return (
    <div className="h-screen w-screen flex flex-col bg-gradient-to-br from-slate-100 via-white to-slate-200 overflow-hidden">
      <TopBar
        zoom={zoom}
        setZoom={setZoom}
        onFullScreen={handleFullScreen}
        onExport={handleExportPDF}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onSave={() => alert("Project saved successfully!")}
      />

      <div className="flex flex-1 overflow-hidden relative">
        <SideNav
          tool={tool}
          onPick={setTool}
          // Design
          onDesignHover={() => setDesignOpen(true)}
          onDesignLeave={() => !designPinned && setDesignOpen(false)}
          onDesignClick={() =>
            setDesignPinned((p) => (p ? (setDesignOpen(false), false) : true))
          }
          // Image
          onImageHover={() => setImageOpen(true)}
          onImageLeave={() => !imagePinned && setImageOpen(false)}
          onImageClick={() =>
            setImagePinned((p) => (p ? (setImageOpen(false), false) : true))
          }
          // Text
          onTextHover={() => setTextOpen(true)}
          onTextLeave={() => !textPinned && setTextOpen(false)}
          onTextClick={() =>
            setTextPinned((p) => (p ? (setTextOpen(false), false) : true))
          }
          // Shapes
          onShapesHover={() => setShapesOpen(true)}
          onShapesLeave={() => !shapesPinned && setShapesOpen(false)}
          onShapesClick={() =>
            setShapesPinned((p) => (p ? (setShapesOpen(false), false) : true))
          }
          // Draw
          onDrawHover={() => setDrawOpen(true)}
          onDrawLeave={() => !drawPinned && setDrawOpen(false)}
          onDrawClick={() =>
            setDrawPinned((p) => (p ? (setDrawOpen(false), false) : true))
          }
          //ai
          onAIHover={() => setAiOpen(true)}
          onAILeave={() => !aiPinned && setAiOpen(false)}
          onAIClick={() => {
            if (aiUsagePolicy === "free") {
              alert("Upgrade to Pro or Max to use AI features.");
              return;
            }
            if (aiUsagePolicy === "limited" && aiClicksToday >= DAILY_LIMIT) {
              alert(
                "You've reached today’s AI limit. Upgrade to Max for unlimited access."
              );
              return;
            }
            setAiPinned((p) => (p ? (setAiOpen(false), false) : true));
            // count an open as a usage (or move this to onChoose if you prefer)
            bumpAiUsage();
          }}
          //seetigs
          onSettingsHover={() => setSettingsOpen(true)}
          onSettingsLeave={() => !settingsPinned && setSettingsOpen(false)}
          onSettingsClick={() =>
            setSettingsPinned((p) =>
              p ? (setSettingsOpen(false), false) : true
            )
          }
        />

        {/* Hover/pinned sub-panels */}
        <DesignPanel
          open={designOpen}
          pinned={designPinned}
          onPinToggle={() => setDesignPinned((p) => !p)}
          onClose={() => setDesignOpen(false)}
          onPick={applyTemplate}
          templates={templates}
        />
        <ImagePanel
          open={imageOpen}
          pinned={imagePinned}
          onPinToggle={() => setImagePinned((p) => !p)}
          onClose={() => setImageOpen(false)}
          images={library}
          onDelete={handleDeleteFromLibrary}
          onUpload={handleUploadImages}
          onPick={addToCanvas}
          onEdit={handleEditImage} // Add this line
        />
        <TextPanel
          open={textOpen}
          pinned={textPinned}
          onPinToggle={() => setTextPinned((p) => !p)}
          onClose={() => setTextOpen(false)}
          onAddText={handleAddText}
          onApplySelected={handleApplySelectedText}
          selected={selectedText}
        />
        {selectedShape && (
          <div className="absolute top-20 left-80 bg-white shadow p-3 rounded">
            <label className="text-xs text-gray-500">Fill Color</label>
            <input
              aria-label="Fill Color"
              type="color"
              value={selectedShape.fill || "#000000"}
              onChange={(e) => {
                const newFill = e.target.value;
                setSelectedShape((s) => (s ? { ...s, fill: newFill } : s));
                setTextUpdate({
                  id: selectedShape.id,
                  patch: { fill: newFill },
                  version: textUpdateVersion + 1,
                });
                setTextUpdateVersion((v) => v + 1);
              }}
            />
          </div>
        )}
        <ShapesPanel
          open={shapesOpen}
          pinned={shapesPinned}
          onPinToggle={() => setShapesPinned((p) => !p)}
          onClose={() => setShapesOpen(false)}
          onPick={(preset) => handleAddShape(preset)}
          selectedShape={selectedShape}
          onDeleteSelected={() => {
            if (selectedShape) {
              setDeleteShapeId(selectedShape.id);
              setSelectedShape(null);
            }
          }}
          onColorChange={(newColor) => {
            if (!selectedShape) return;
            // reflect in side-panel state
            setSelectedShape((s) => (s ? { ...s, fill: newColor } : s));
            // notify canvas to apply color to the correct property (fill or stroke)
            setShapeColorUpdate({
              id: selectedShape.id,
              color: newColor,
              version: shapeColorVersion + 1,
            });
            setShapeColorVersion((v) => v + 1);
          }}
        />
        <DrawPanel
          open={drawOpen}
          pinned={drawPinned}
          onPinToggle={() => setDrawPinned((p) => !p)}
          onClose={() => setDrawOpen(false)}
          onPick={(pickedTool, optionColor) => {
            const t = pickedTool as "pen" | "highlighter" | "pencil" | "eraser";
            const defaults: Record<typeof t, string | undefined> = {
              pen: "#3b82f6",
              highlighter: "#facc15",
              pencil: "#000000",
              eraser: undefined,
            };
            setDrawSettings({ tool: t, color: optionColor || defaults[t] });
            setTool("draw");
          }}
          selectedStroke={selectedStroke}
          onDeleteSelectedStroke={() => {
            if (!selectedStroke) return;
            setDeleteShapeId(selectedStroke.id); // reuse your delete-by-id
            setSelectedStroke(null);
          }}
        />
        <AIPanel
          open={aiOpen}
          pinned={aiPinned}
          onPinToggle={() => setAiPinned((p) => !p)}
          onClose={() => setAiOpen(false)}
          templates={aiTemplates}
          greetings={aiGreetings}
          onUpdateTemplate={handleUpdateTemplate}
          onUpdateGreeting={handleUpdateGreeting} // This now uses the updated function
          onDeleteGreeting={handleDeleteGreeting}
          onChoose={handleAIChoose} // Use the new handler
        />
        <SettingsPanel
          open={settingsOpen}
          pinned={settingsPinned}
          onPinToggle={() => setSettingsPinned((p) => !p)}
          onClose={() => setSettingsOpen(false)}
          onOpenPricing={() => setPricingOpen(true)}
        />

        <PricingModal
          open={pricingOpen}
          onClose={() => setPricingOpen(false)}
          onChoose={(plan) => {
            setActivePlan(plan);
            setPricingOpen(false);
            // Optional toast/alert – replace as you like
            alert(`Switched to ${plan.toUpperCase()} plan`);
          }}
        />
        <ImageEditor
          open={imageEditorOpen}
          imageUrl={editingImageUrl}
          onClose={() => setImageEditorOpen(false)}
          onSave={handleSaveEditedImage}
        />
        {/* Pages area: keep all canvases mounted (state is preserved) */}
        <main className="flex-1 bg-gradient-to-br from-slate-100/50 via-white/80 to-slate-50 overflow-auto">
          <div
            ref={canvasWrapRef}
            className="min-h-full flex flex-col items-center"
          >
            <div className="w-full max-w-[1400px] px-8 pt-8 pb-24">
              {pageList.map((p, i) => (
                <div
                  key={p.id}
                  className={i === activePage ? "block" : "hidden"}
                >
                  <CanvasBoard
                    ref={(el) => {
                      canvasRefs.current[i] = el;
                    }}
                    zoom={zoom}
                    tool={tool}
                    setTool={setTool}
                    background={backgrounds[i]}
                    images={canvasImagesPerPage[i]}
                    textPreset={textPreset}
                    onTextSelected={(id, props) =>
                      setSelectedText({ ...props, id })
                    }
                    onSelectionCleared={() => {
                      setSelectedText(null);
                      setSelectedShape(null);
                      setSelectedStroke(null);
                    }}
                    onStrokeSelected={(id, props) =>
                      setSelectedStroke({ ...props, id })
                    }
                    textUpdate={textUpdate}
                    shapePreset={shapePreset}
                    pendingTextAdd={pendingTextAdd}
                    onTextAdded={(textId, greetingIndex) => {
                      setPendingTextAdd(null);
                      handleTextAddedToCanvas(textId, greetingIndex); // ADD THIS LINE
                    }}
                    onShapeSelected={(id: string, props: { fill?: string }) =>
                      setSelectedShape({ ...props, id })
                    }
                    drawSettings={drawSettings}
                    deleteTextId={deleteTextId}
                    onTextDeleted={() => setDeleteTextId(null)}
                    deleteShapeId={deleteShapeId}
                    onShapeDeleted={() => setDeleteShapeId(null)}
                    shapeColorChange={shapeColorUpdate}
                    deleteImageId={deleteImageId}
                    onImageDeleted={() => setDeleteImageId(null)}
                    onImageSelected={(id: string) =>
                      setSelectedShape({ id, fill: "#000000" })
                    }
                    deleteImageByUrl={deleteImageByUrl}
                    onImageDeletedByUrl={() => setDeleteImageByUrl(null)}
                    deleteTextIds={deleteTextIds}
                    onTextsDeleted={() => setDeleteTextIds([])}
                  />
                </div>
              ))}
            </div>
          </div>
        </main>

        {/* Simple Grid View overlay */}
        {gridOpen && (
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50"
            onClick={() => setGridOpen(false)}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl p-6 w-[90%] max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-800">Pages</h3>
                <button
                  className="px-3 py-1.5 rounded-lg border text-slate-700 hover:bg-slate-50"
                  onClick={() => setGridOpen(false)}
                >
                  Close
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {pageList.map((p, i) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setActivePage(i);
                      setGridOpen(false);
                    }}
                    className={`relative aspect-[8/11] rounded-xl border-2 bg-white shadow-md hover:shadow-lg transition ${
                      i === activePage
                        ? "border-blue-500 ring-2 ring-blue-500/30"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                    title={`Page ${i + 1}`}
                  >
                    <span className="absolute bottom-2 left-2 text-xs text-slate-600">
                      {i + 1}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <PagesBar
        pages={pageList.length}
        activePage={activePage}
        onAdd={handleAddPage}
        onGrid={() => setGridOpen(true)}
        onSelect={setActivePage}
      />
    </div>
  );
}
