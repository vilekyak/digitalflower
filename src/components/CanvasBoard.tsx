import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  forwardRef,
  useImperativeHandle,
} from "react";

import {
  Stage,
  Layer,
  Rect,
  Text,
  Line,
  Transformer,
  Image as KonvaImage,
  Circle,
  RegularPolygon,
  Star,
  Arrow,
} from "react-konva";
import type Konva from "konva";
import { nanoid } from "nanoid";
import type { Tool } from "./SideNav";
import type { TextPreset } from "./TextPanel";
/* ---------------------------------- TYPES --------------------------------- */

type Base = { id: string; x: number; y: number; rotation?: number };

type IRect = Base & {
  type: "rect";
  width: number;
  height: number;
  fill: string;
  cornerRadius?: number;
};

export type IText = Base & {
  type: "text";
  text: string;
  fontSize: number;
  fill: string;
  fontFamily?: string;
  align?: "left" | "center" | "right";
  fontStyle?: "normal" | "bold" | "italic" | "bold italic";
  textDecoration?: "" | "underline";
};

type ILine = Base & {
  type: "line";
  points: number[];
  stroke: string;
  strokeWidth: number;
  dash?: number[];
  opacity?: number;
  globalCompositeOperation?: "source-over" | "destination-out";
};

type IArrow = Base & {
  type: "arrow";
  points: number[];
  stroke: string;
  strokeWidth: number;
};

type ICircle = Base & { type: "circle"; radius: number; fill: string };

type IPoly = Base & {
  type: "poly";
  sides: number;
  radius: number;
  fill: string;
};

type IStar = Base & {
  type: "star";
  innerRadius: number;
  outerRadius: number;
  numPoints: number;
  fill: string;
};

/** NEW: bitmap image as a first-class item */
type IBitmap = Base & {
  type: "image";
  src: string;
  width: number;
  height: number;
};

type Item = IRect | IText | ILine | IArrow | ICircle | IPoly | IStar | IBitmap;

/** Public snapshot type for undo/redo history */
export type BoardSnapshot = {
  items: Array<{ id: string; type: string } & Record<string, unknown>>;
  selectedId: string | null;
};

/** Optional shape preset coming from your Shapes submenu */
export type ShapePreset =
  | { kind: "rect"; fill?: string }
  | { kind: "roundRect"; cornerRadius?: number; fill?: string }
  | { kind: "circle"; fill?: string }
  | { kind: "triangle"; fill?: string }
  | { kind: "diamond"; fill?: string }
  | { kind: "pentagon"; fill?: string }
  | { kind: "hexagon"; fill?: string }
  | { kind: "octagon"; fill?: string }
  | { kind: "star"; points?: number; fill?: string }
  | { kind: "burst"; points?: number; fill?: string }
  | { kind: "arrow"; stroke?: string }
  | { kind: "line"; stroke?: string; dashed?: boolean };

  type CanvasBoardProps = {
    zoom: number;
    tool: Tool;
    setTool: (t: Tool) => void;
    background?: { style?: CSSProperties; imageUrl?: string };
    images?: string[];
    textPreset?: Partial<IText>;
    onTextSelected?: (id: string, props: IText) => void;
    onSelectionCleared?: () => void;
    textUpdate?: { id: string; patch: Partial<IText>; version: number } | null;
    shapePreset?: ShapePreset | null;
    pendingTextAdd?: (TextPreset & { greetingIndex?: number }) | null; // UPDATE THIS LINE
    onTextAdded?: (textId: string, greetingIndex?: number) => void; // UPDATE THIS LINE
    onStateChange?: (state: BoardSnapshot) => void;
    onShapeSelected?: (id: string, props: { fill?: string }) => void;
    drawSettings?: {
      tool: "pen" | "highlighter" | "pencil" | "eraser";
      color?: string;
    };
    deleteTextId?: string | null;
    onTextDeleted?: () => void;
    deleteShapeId?: string | null;
    onShapeDeleted?: () => void;
    shapeColorChange?: { id: string; color: string; version: number } | null;
    onStrokeSelected?: (id: string, props: { color: string }) => void;
    deleteImageId?: string | null;
    onImageDeleted?: () => void;
    onImageSelected?: (id: string) => void;
    deleteImageByUrl?: string | null;
    onImageDeletedByUrl?: () => void;
    deleteTextIds?: string[] | null;
onTextsDeleted?: () => void;
  };

/* --------------------------------- COMPONENT -------------------------------- */

const CanvasBoard = forwardRef<Konva.Stage | null, CanvasBoardProps>(
  function CanvasBoard(
    {
      zoom,
      tool,
      setTool,
      background,
      images = [],
      textPreset,
      onTextSelected,
      onSelectionCleared,
      textUpdate,
      shapePreset = null,
      pendingTextAdd = null, // ADD THIS LINE
      onTextAdded,
      onStateChange,
      onShapeSelected,
      drawSettings = { tool: "pen", color: "#3b82f6" },
      deleteTextId,
      onTextDeleted,
      deleteShapeId,
      onShapeDeleted,
      shapeColorChange,
      onStrokeSelected,
      deleteImageId,
      onImageDeleted,
      onImageSelected,
      deleteImageByUrl,
      onImageDeletedByUrl,
      deleteTextIds,
      onTextsDeleted
    },
    ref
  ) {
    const A4W = 800;
    const A4H = 800 * 1.414;
    const stageRef = useRef<Konva.Stage>(null!);
    const trRef = useRef<Konva.Transformer>(null!);
    useImperativeHandle(ref, () => stageRef.current);
    const [items, setItems] = useState<Item[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const scale = zoom / 100;

    // Stage centering is handled by container layout; no explicit positioning
    const update = (id: string, patch: Partial<Item>) =>
      setItems((prev) =>
        prev.map((it) => (it.id === id ? ({ ...it, ...patch } as Item) : it))
      );
      useEffect(() => {
        if (!deleteTextIds || deleteTextIds.length === 0) return;
        
        setItems((prev) => prev.filter((it) => !deleteTextIds.includes(it.id)));
        
        // Clear selection if any of the deleted items was selected
        if (deleteTextIds.includes(selectedId || '')) {
          setSelectedId(null);
          onSelectionCleared?.();
        }
        
        onTextsDeleted?.();
      }, [deleteTextIds, selectedId, onSelectionCleared, onTextsDeleted]);
    // Add this useEffect for image deletion
    useEffect(() => {
      if (!deleteImageId) return;
      setItems((prev) => prev.filter((it) => it.id !== deleteImageId));
      if (selectedId === deleteImageId) setSelectedId(null);
      onImageDeleted?.();
    }, [deleteImageId, selectedId, onImageDeleted]);
    useEffect(() => {
      if (!deleteImageByUrl) return;

      setItems((prev) =>
        prev.filter((it) => {
          if (it.type === "image") {
            const imgItem = it as IBitmap;
            return imgItem.src !== deleteImageByUrl;
          }
          return true; // Keep non-image items
        })
      );

      // Clear selection if the selected item was deleted
      setItems((prev) => {
        const selectedItem = prev.find((it) => it.id === selectedId);
        if (
          selectedItem?.type === "image" &&
          (selectedItem as IBitmap).src === deleteImageByUrl
        ) {
          setSelectedId(null);
          onSelectionCleared?.();
        }
        return prev;
      });

      onImageDeletedByUrl?.();
    }, [deleteImageByUrl, selectedId, onImageDeletedByUrl, onSelectionCleared]);
    // apply external text updates
    // Replace the existing textUpdate useEffect with this:
    useEffect(() => {
      if (!textUpdate) return;

      setItems((prev) =>
        prev.map((it) => {
          if (it.id === textUpdate.id && it.type === "text") {
            const updatedItem = { ...it, ...textUpdate.patch } as IText;
            return updatedItem;
          }
          return it;
        })
      );
    }, [textUpdate?.id, textUpdate?.version, textUpdate]); // Changed dependencies
    // After the existing useEffect for textUpdate
    useEffect(() => {
      if (deleteTextId) {
        setItems((prev) => prev.filter((it) => it.id !== deleteTextId));
        onTextDeleted?.();
      }
    }, [deleteTextId, onTextDeleted]);

    useEffect(() => {
      if (!deleteShapeId) return;
      setItems((prev) => prev.filter((it) => it.id !== deleteShapeId));
      if (selectedId === deleteShapeId) setSelectedId(null);
      onShapeDeleted?.();
    }, [deleteShapeId, onShapeDeleted, selectedId]);
    useEffect(() => {
      if (!deleteShapeId) return;
      setItems((prev) => prev.filter((it) => it.id !== deleteShapeId));
      if (selectedId === deleteShapeId) setSelectedId(null);
      onShapeDeleted?.();
    }, [deleteShapeId, selectedId, onShapeDeleted]);
    useEffect(() => {
      if (!shapeColorChange) return;
      const { id, color } = shapeColorChange;

      setItems((prev) =>
        prev.map((it) => {
          if (it.id !== id) return it;
          if (it.type === "line" || it.type === "arrow") {
            // lines/arrows use stroke
            return { ...it, stroke: color } as Item;
          }
          // other shapes that have 'fill'
          if ("fill" in it) {
            return { ...it, fill: color } as Item;
          }
          return it;
        })
      );
    }, [shapeColorChange?.id, shapeColorChange?.version, shapeColorChange]); // keep version to force apply

    // helper: resolve brush style
    const getBrushStyle = () => {
      const mode = drawSettings.tool;
      switch (mode) {
        case "pen":
          return {
            stroke: drawSettings.color || "#3b82f6",
            strokeWidth: 4,
            opacity: 1,
            globalCompositeOperation: "source-over" as const,
          };
        case "pencil":
          return {
            stroke: drawSettings.color || "#000000",
            strokeWidth: 2,
            opacity: 0.9,
            globalCompositeOperation: "source-over" as const,
          };
        case "highlighter":
          return {
            stroke: drawSettings.color || "#facc15",
            strokeWidth: 14,
            opacity: 0.35,
            globalCompositeOperation: "source-over" as const,
          };
        case "eraser":
          return {
            stroke: "#000000",
            strokeWidth: 20,
            opacity: 1,
            globalCompositeOperation: "destination-out" as const,
          };
      }
    };
    /* ---------------------------- helper: add shape --------------------------- */
    const addShapeFromPreset = (
      x: number,
      y: number,
      preset: ShapePreset
    ): Item => {
      const id = nanoid();
      const fill = (preset as { fill?: string }).fill || "#111111";
      switch (preset.kind) {
        case "rect":
          return {
            id,
            type: "rect",
            x,
            y,
            width: 160,
            height: 100,
            fill,
          } as IRect;
        case "roundRect":
          return {
            id,
            type: "rect",
            x,
            y,
            width: 180,
            height: 110,
            fill,
            cornerRadius: preset.cornerRadius ?? 16,
          } as IRect;
        case "circle":
          return { id, type: "circle", x, y, radius: 60, fill } as ICircle;
        case "triangle":
          return {
            id,
            type: "poly",
            x,
            y,
            sides: 3,
            radius: 70,
            fill,
          } as IPoly;
        case "diamond":
          return {
            id,
            type: "poly",
            x,
            y,
            sides: 4,
            radius: 70,
            rotation: 45,
            fill,
          } as IPoly;
        case "pentagon":
          return {
            id,
            type: "poly",
            x,
            y,
            sides: 5,
            radius: 70,
            fill,
          } as IPoly;
        case "hexagon":
          return {
            id,
            type: "poly",
            x,
            y,
            sides: 6,
            radius: 70,
            fill,
          } as IPoly;
        case "octagon":
          return {
            id,
            type: "poly",
            x,
            y,
            sides: 8,
            radius: 70,
            fill,
          } as IPoly;
        case "star":
          return {
            id,
            type: "star",
            x,
            y,
            numPoints: preset.points ?? 5,
            innerRadius: 35,
            outerRadius: 70,
            fill,
          } as IStar;
        case "burst":
          return {
            id,
            type: "star",
            x,
            y,
            numPoints: preset.points ?? 12,
            innerRadius: 30,
            outerRadius: 70,
            fill,
          } as IStar;
        case "arrow":
          return {
            id,
            type: "arrow",
            x: 0,
            y: 0,
            points: [x - 80, y, x + 80, y],
            stroke: preset.stroke || "#111",
            strokeWidth: 3,
          } as IArrow;
        case "line":
          return {
            id,
            type: "line",
            x: 0,
            y: 0,
            points: [x - 80, y, x + 80, y],
            stroke: preset.stroke || "#111",
            strokeWidth: 3,
            dash: preset.dashed ? [10, 8] : undefined,
          } as ILine;
      }
    };
    // In CanvasBoard.tsx, add this useEffect:
    // In CanvasBoard.tsx, add this useEffect
    useEffect(() => {
      if (tool === "shape" && shapePreset) {
        // Auto-place shape at canvas center when tool becomes "shape"
        const centerX = A4W / 2;
        const centerY = A4H / 2;
        const item = addShapeFromPreset(centerX, centerY, shapePreset);
        setItems((p) => [...p, item]);
        setSelectedId(item.id);
        if ("fill" in item) {
          onShapeSelected?.(item.id, { fill: item.fill as string });
        }
        setTool("select"); // This setTool comes from props
      }
    }, [tool, shapePreset, setTool, onShapeSelected, A4H]); // Add dependencies
    /* ------------------------------ stage events ----------------------------- */
    const onStageDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
      const stage = stageRef.current;
      const pos = stage?.getPointerPosition();
      if (!stage || !pos) return;

      if (e.target === stage) {
        setSelectedId(null);
        onSelectionCleared?.();
      }

      if (tool === "text") {
        const id = nanoid();
        const base: IText = {
          id,
          type: "text",
          x: pos.x,
          y: pos.y,
          text: textPreset?.text ?? "Click to edit",
          fontSize: textPreset?.fontSize ?? 24,
          fill: textPreset?.fill ?? "#1e293b",
          fontFamily: textPreset?.fontFamily,
          align: textPreset?.align ?? "left",
        };
        setItems((p) => [...p, base]);
        setSelectedId(id);
        onTextSelected?.(id, base);
        setTool("select");
      } else if (tool === "rect") {
        const id = nanoid();
        setItems((p) => [
          ...p,
          {
            id,
            type: "rect",
            x: pos.x,
            y: pos.y,
            width: 160,
            height: 100,
            fill: "#3b82f6",
          },
        ]);
        setSelectedId(id);
        setTool("select");
      } else if (tool === "draw") {
        const id = nanoid();
        const style = getBrushStyle();
        setItems((p) => [
          ...p,
          {
            id,
            type: "line",
            x: 0,
            y: 0,
            points: [pos.x, pos.y],
            stroke: style.stroke,
            strokeWidth: style.strokeWidth,
            opacity: style.opacity,
            globalCompositeOperation: style.globalCompositeOperation,
          } as ILine,
        ]);
        setSelectedId(id);
        setIsDrawing(true);
      }
    };

    const onStageMove = () => {
      if (!isDrawing || !selectedId) return;
      const pos = stageRef.current?.getPointerPosition();
      if (!pos) return;
      setItems((prev) =>
        prev.map((it) =>
          it.id === selectedId && it.type === "line"
            ? { ...it, points: [...(it as ILine).points, pos.x, pos.y] }
            : it
        )
      );
    };

    const onStageUp = () => setIsDrawing(false);

    /* -------------------------- add images as items -------------------------- */
    const addedImagesRef = useRef<Set<string>>(new Set());

    useEffect(() => {
      const centerX = (A4W - 300) / 2;
      const centerY = (A4H - 200) / 2;

      const newItems: Item[] = [];
      images.forEach((src, index) => {
        // Use a combination of src + index to allow same image multiple times
        const imageKey = `${src}-${index}`;
        if (!addedImagesRef.current.has(imageKey)) {
          addedImagesRef.current.add(imageKey);
          newItems.push({
            id: nanoid(),
            type: "image",
            src,
            x: centerX + index * 20, // Slight offset for multiple images
            y: centerY + index * 20,
            width: 300,
            height: 200,
          } as IBitmap);
        }
      });

      if (newItems.length) setItems((prev) => [...prev, ...newItems]);
    }, [images, A4W, A4H]);
    useEffect(() => {
      if (images.length === 0) {
        addedImagesRef.current.clear();
      }
    }, [images.length]);
    /* ---------------------- attach text------------------ */
    // Add this useEffect after the existing ones
    useEffect(() => {
      if (pendingTextAdd) {
        const centerX = A4W / 2;
        const centerY = A4H / 2;
        const id = nanoid();
        const base: IText = {
          id,
          type: "text",
          x: centerX,
          y: centerY,
          text: pendingTextAdd.text,
          fontSize: pendingTextAdd.fontSize,
          fill: pendingTextAdd.fill || "#1e293b",
          fontFamily: pendingTextAdd.fontFamily,
          align: pendingTextAdd.align || "left",
        };
        
        setItems((prev) => [...prev, base]);
        setSelectedId(id);
        onTextSelected?.(id, base);
        
        // Pass the textId and greetingIndex back to parent
        onTextAdded?.(id, pendingTextAdd.greetingIndex);
      }
    }, [pendingTextAdd, A4W, A4H, onTextSelected, onTextAdded]);
    /*-----------undo redo-----------*/
    // Save state changes to history
    useEffect(() => {
      const state: BoardSnapshot = {
        items: items as unknown as BoardSnapshot["items"],
        selectedId,
      };
      onStateChange?.(state);
    }, [items, selectedId, onStateChange]);

    /* ---------------------- attach Transformer to selection ------------------ */
    useEffect(() => {
      const tr = trRef.current;
      const stage = stageRef.current;
      if (!tr || !stage) return;

      if (!selectedId) {
        tr.nodes([]);
        tr.getLayer()?.batchDraw();
        return;
      }

      const node = stage.findOne(`#${selectedId}`);
      if (node) {
        tr.nodes([node as Konva.Node]);
        tr.getLayer()?.batchDraw();
      }
    }, [selectedId]);

    /* ------------------------ child: bitmap image renderer ------------------------ */
    function BitmapImage({
      item,
      onSelect,
      onUpdate,
    }: {
      item: IBitmap;
      onSelect: () => void;
      onUpdate: (patch: Partial<Item>) => void;
    }) {
      const [imgObj, setImgObj] = useState<HTMLImageElement | null>(null);
      useEffect(() => {
        const im = new window.Image();
        im.crossOrigin = "anonymous";
        im.src = item.src;
        im.onload = () => setImgObj(im);
      }, [item.src]);

      if (!imgObj) return null;
      return (
        <KonvaImage
          id={item.id}
          image={imgObj}
          x={item.x}
          y={item.y}
          width={item.width}
          height={item.height}
          rotation={item.rotation || 0}
          draggable
          onClick={(e) => {
            // Stop event propagation to prevent stage click
            e.cancelBubble = true;
            onSelect();
            onImageSelected?.(item.id);
          }}
          onTap={(e) => {
            // For mobile touch events
            e.cancelBubble = true;
            onSelect();
          }}
          onDragEnd={(e) => {
            onUpdate({ x: e.target.x(), y: e.target.y() });
          }}
          onTransformEnd={(e) => {
            const node = e.target as Konva.Image;
            const scaleX = node.scaleX();
            const scaleY = node.scaleY();

            // Reset scale to 1 and update actual dimensions
            node.scaleX(1);
            node.scaleY(1);

            onUpdate({
              x: node.x(),
              y: node.y(),
              width: Math.max(10, item.width * scaleX), // Minimum width of 10px
              height: Math.max(10, item.height * scaleY), // Minimum height of 10px
              rotation: node.rotation(),
            });
          }}
          // Add these properties for better selection feedback
          perfectDrawEnabled={false}
        />
      );
    }

    /* --------------------------------- render -------------------------------- */
    return (
      <div
        ref={containerRef}
        className="w-full h-full flex justify-center items-center overflow-auto"
      >
        <div
          className="bg-white shadow-2xl border border-slate-200 relative overflow-hidden"
          style={{
            width: A4W * scale,
            height: A4H * scale,
            minWidth: A4W * scale,
            minHeight: A4H * scale,
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              background: "#ffffff",
              ...(background?.style ?? {}),
              ...(background?.imageUrl
                ? {
                    backgroundImage: `url(${background.imageUrl})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }
                : {}),
            }}
          />
          <Stage
            ref={stageRef}
            width={A4W}
            height={A4H}
            scaleX={scale}
            scaleY={scale}
            onMouseDown={onStageDown}
            onMousemove={onStageMove}
            onMouseup={onStageUp}
          >
            <Layer>
              {items.map((it) => {
                switch (it.type) {
                  case "rect":
                    return (
                      <Rect
                        id={it.id}
                        key={it.id}
                        x={it.x}
                        y={it.y}
                        width={(it as IRect).width}
                        height={(it as IRect).height}
                        cornerRadius={(it as IRect).cornerRadius}
                        fill={(it as IRect).fill}
                        draggable
                        onClick={() => {
                          setSelectedId(it.id);
                          onShapeSelected?.(it.id, {
                            fill: (it as IRect).fill,
                          });
                          onStrokeSelected?.(it.id, {
                            color: (it as IRect).fill,
                          });
                        }}
                        onDragEnd={(e) =>
                          update(it.id, { x: e.target.x(), y: e.target.y() })
                        }
                        onTransformEnd={(e) => {
                          const node = e.target as Konva.Rect;
                          const scaleX = node.scaleX();
                          const scaleY = node.scaleY();
                          node.scale({ x: 1, y: 1 });
                          update(it.id, {
                            x: node.x(),
                            y: node.y(),
                            width: (it as IRect).width * scaleX,
                            height: (it as IRect).height * scaleY,
                            rotation: node.rotation(),
                          });
                        }}
                      />
                    );
                  case "circle":
                    return (
                      <Circle
                        id={it.id}
                        key={it.id}
                        x={it.x}
                        y={it.y}
                        radius={(it as ICircle).radius}
                        fill={(it as ICircle).fill}
                        draggable
                        onClick={() => {
                          setSelectedId(it.id);
                          onShapeSelected?.(it.id, {
                            fill: (it as ICircle).fill,
                          });
                          onStrokeSelected?.(it.id, {
                            color: (it as ICircle).fill,
                          });
                        }}
                        onDragEnd={(e) =>
                          update(it.id, { x: e.target.x(), y: e.target.y() })
                        }
                        onTransformEnd={(e) => {
                          const node = e.target as Konva.Circle;
                          const scaleX = node.scaleX();
                          const scaleY = node.scaleY();
                          node.scale({ x: 1, y: 1 });
                          update(it.id, {
                            x: node.x(),
                            y: node.y(),
                            radius:
                              (it as ICircle).radius * Math.max(scaleX, scaleY),
                            rotation: node.rotation(),
                          });
                        }}
                      />
                    );
                  case "poly":
                    return (
                      <RegularPolygon
                        id={it.id}
                        key={it.id}
                        x={it.x}
                        y={it.y}
                        sides={(it as IPoly).sides}
                        radius={(it as IPoly).radius}
                        rotation={it.rotation || 0}
                        fill={(it as IPoly).fill}
                        draggable
                        onClick={() => {
                          setSelectedId(it.id);
                          onShapeSelected?.(it.id, {
                            fill: (it as IPoly).fill,
                          });
                          onStrokeSelected?.(it.id, {
                            color: (it as IPoly).fill,
                          });
                        }}
                        onDragEnd={(e) =>
                          update(it.id, { x: e.target.x(), y: e.target.y() })
                        }
                        onTransformEnd={(e) => {
                          const node = e.target as Konva.RegularPolygon;
                          const scaleX = node.scaleX();
                          const scaleY = node.scaleY();
                          node.scale({ x: 1, y: 1 });
                          update(it.id, {
                            x: node.x(),
                            y: node.y(),
                            radius:
                              (it as IPoly).radius * Math.max(scaleX, scaleY),
                            rotation: node.rotation(),
                          });
                        }}
                      />
                    );
                  case "star":
                    return (
                      <Star
                        id={it.id}
                        key={it.id}
                        x={it.x}
                        y={it.y}
                        numPoints={(it as IStar).numPoints}
                        innerRadius={(it as IStar).innerRadius}
                        outerRadius={(it as IStar).outerRadius}
                        fill={(it as IStar).fill}
                        draggable
                        onClick={() => {
                          setSelectedId(it.id);
                          onShapeSelected?.(it.id, {
                            fill: (it as IStar).fill,
                          });
                          onStrokeSelected?.(it.id, {
                            color: (it as IStar).fill,
                          });
                        }}
                        onDragEnd={(e) =>
                          update(it.id, { x: e.target.x(), y: e.target.y() })
                        }
                        onTransformEnd={(e) => {
                          const node = e.target as Konva.Star;
                          const scaleX = node.scaleX();
                          const scaleY = node.scaleY();
                          node.scale({ x: 1, y: 1 });
                          update(it.id, {
                            x: node.x(),
                            y: node.y(),
                            innerRadius:
                              (it as IStar).innerRadius *
                              Math.max(scaleX, scaleY),
                            outerRadius:
                              (it as IStar).outerRadius *
                              Math.max(scaleX, scaleY),
                            rotation: node.rotation(),
                          });
                        }}
                      />
                    );
                  case "arrow":
                    return (
                      <Arrow
                        id={it.id}
                        key={it.id}
                        points={(it as IArrow).points}
                        stroke={(it as IArrow).stroke}
                        strokeWidth={(it as IArrow).strokeWidth}
                        pointerLength={14}
                        pointerWidth={14}
                        onClick={() => {
                          setSelectedId(it.id);
                          onShapeSelected?.(it.id, {
                            fill: (it as IArrow).stroke,
                          });
                          onStrokeSelected?.(it.id, {
                            color: (it as IArrow).stroke,
                          });
                        }}
                        draggable
                        onDragEnd={(e) => {
                          const deltaX = e.target.x();
                          const deltaY = e.target.y();
                          const currentPoints = (it as IArrow).points;
                          const newPoints = [];
                          for (let i = 0; i < currentPoints.length; i += 2) {
                            newPoints.push(
                              currentPoints[i] + deltaX,
                              currentPoints[i + 1] + deltaY
                            );
                          }
                          update(it.id, { points: newPoints });
                          e.target.position({ x: 0, y: 0 });
                        }}
                      />
                    );
                  case "line":
                    return (
                      <Line
                        id={it.id}
                        key={it.id}
                        points={(it as ILine).points}
                        stroke={(it as ILine).stroke}
                        strokeWidth={(it as ILine).strokeWidth}
                        dash={(it as ILine).dash}
                        lineCap="round"
                        lineJoin="round"
                        opacity={(it as ILine).opacity}
                        globalCompositeOperation={
                          (it as ILine).globalCompositeOperation
                        }
                        onClick={() => {
                          setSelectedId(it.id);
                          onShapeSelected?.(it.id, {
                            fill: (it as ILine).stroke,
                          });
                          onStrokeSelected?.(it.id, {
                            color: (it as ILine).stroke,
                          });
                        }}
                        draggable
                        onDragEnd={(e) => {
                          const deltaX = e.target.x();
                          const deltaY = e.target.y();
                          const currentPoints = (it as ILine).points;
                          const newPoints = [];
                          for (let i = 0; i < currentPoints.length; i += 2) {
                            newPoints.push(
                              currentPoints[i] + deltaX,
                              currentPoints[i + 1] + deltaY
                            );
                          }
                          update(it.id, { points: newPoints });
                          e.target.position({ x: 0, y: 0 });
                        }}
                      />
                    );
                  case "text": {
                    const textItem = it as IText;
                    return (
                      <Text
                        id={textItem.id}
                        key={textItem.id}
                        x={textItem.x}
                        y={textItem.y}
                        text={textItem.text}
                        fontSize={textItem.fontSize}
                        fill={textItem.fill}
                        fontFamily={textItem.fontFamily || "Arial"}
                        align={textItem.align || "left"}
                        fontStyle={textItem.fontStyle || "normal"}
                        textDecoration={textItem.textDecoration || ""} // underline
                        rotation={textItem.rotation || 0}
                        draggable
                        onClick={() => {
                          setSelectedId(textItem.id);
                          onTextSelected?.(textItem.id, textItem);
                        }}
                        onDblClick={() => {
                          // Remove the window.prompt approach
                          // Instead, make the text editable in place
                          const textNode = stageRef.current?.findOne(
                            `#${textItem.id}`
                          ) as Konva.Text;
                          if (!textNode) return;

                          // Hide the text node temporarily
                          textNode.hide();

                          // Create a textarea for editing
                          const textPosition = textNode.absolutePosition();
                          const stageBox = stageRef.current
                            ?.container()
                            .getBoundingClientRect();
                          const areaPosition = {
                            x: stageBox!.left + textPosition.x,
                            y: stageBox!.top + textPosition.y,
                          };

                          // Create textarea
                          const textarea = document.createElement("textarea");
                          document.body.appendChild(textarea);

                          // Style the textarea to match the text
                          textarea.value = textItem.text;
                          textarea.style.position = "absolute";
                          textarea.style.top = areaPosition.y + "px";
                          textarea.style.left = areaPosition.x + "px";
                          textarea.style.width = textNode.width() + "px";
                          textarea.style.height = textNode.height() + "px";
                          textarea.style.fontSize = textItem.fontSize + "px";
                          textarea.style.border = "2px solid #4f46e5";
                          textarea.style.padding = "4px";
                          textarea.style.margin = "0px";
                          textarea.style.overflow = "hidden";
                          textarea.style.background = "white";
                          textarea.style.outline = "none";
                          textarea.style.resize = "none";
                          textarea.style.lineHeight = "1.2";
                          textarea.style.fontFamily =
                            textItem.fontFamily || "Arial";
                          textarea.style.transformOrigin = "left top";
                          textarea.style.textAlign = textItem.align || "left";
                          textarea.style.color = textItem.fill;
                          textarea.style.zIndex = "1000";

                          // Focus and select all text
                          textarea.focus();
                          textarea.select();

                          // Function to remove textarea and update text
                          const removeTextarea = () => {
                            const newText = textarea.value;
                            document.body.removeChild(textarea);
                            textNode.show();
                            textNode.text(newText);
                            update(textItem.id, { text: newText });
                            textNode.getLayer()?.batchDraw();
                          };

                          // Handle events
                          textarea.addEventListener("keydown", (e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              removeTextarea();
                            } else if (e.key === "Escape") {
                              textarea.value = textItem.text; // Reset to original
                              removeTextarea();
                            }
                          });

                          textarea.addEventListener("blur", removeTextarea);
                        }}
                        onDragEnd={(e) =>
                          update(textItem.id, {
                            x: e.target.x(),
                            y: e.target.y(),
                          })
                        }
                        onTransformEnd={(e) => {
                          const node = e.target as Konva.Text;
                          const scaleX = node.scaleX();
                          const scaleY = node.scaleY();

                          // Reset scale and update font size instead
                          node.scale({ x: 1, y: 1 });
                          const newFontSize =
                            textItem.fontSize * Math.max(scaleX, scaleY);

                          update(textItem.id, {
                            x: node.x(),
                            y: node.y(),
                            fontSize: newFontSize,
                            rotation: node.rotation(),
                          });
                        }}
                      />
                    );
                  }
                  case "image":
                    return (
                      <BitmapImage
                        key={it.id}
                        item={it as IBitmap}
                        onSelect={() => {
                          setSelectedId(it.id);
                          onShapeSelected?.(it.id, { fill: "#000000" });
                        }}
                        onUpdate={(patch) => update(it.id, patch)}
                      />
                    );
                }
              })}

              {/* Single transformer for whatever is selected */}
              <Transformer
                ref={trRef}
                rotateEnabled
                enabledAnchors={[
                  "top-left",
                  "top-center",
                  "top-right",
                  "middle-left",
                  "middle-right",
                  "bottom-left",
                  "bottom-center",
                  "bottom-right",
                ]}
              />
            </Layer>
          </Stage>
        </div>
      </div>
    );
  }
);
export default CanvasBoard;
