import { useState, useRef, useEffect } from 'react';
import { LuX, LuRotateCw, LuFlipHorizontal, LuFlipVertical, LuDownload } from 'react-icons/lu';

interface ImageEditorProps {
  open: boolean;
  imageUrl: string;
  onClose: () => void;
  onSave: (editedImageUrl: string) => void;
}

export default function ImageEditor({ open, imageUrl, onClose, onSave }: ImageEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  // Filters & transforms
  const [filters, setFilters] = useState({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0,
    hue: 0,
  });
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);

  // Crop state
  const [cropMode, setCropMode] = useState(false);
  const [cropArea, setCropArea] = useState({ x: 0, y: 0, width: 0, height: 0 }); // canvas-space
  const [isDraggingCrop, setIsDraggingCrop] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  // Load the image
  useEffect(() => {
    if (open && imageUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        setImage(img);
        // Default crop: none (0 area) until user drags
        setCropArea({ x: 0, y: 0, width: 0, height: 0 });
      };
      img.src = imageUrl;
    }
  }, [open, imageUrl]);

  // Redraw when anything changes
  useEffect(() => {
    if (image && canvasRef.current) drawImage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [image, filters, rotation, flipH, flipV, cropMode, cropArea.x, cropArea.y, cropArea.width, cropArea.height]);

  // Draw current image + (optional) crop overlay
  const drawImage = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !image) return;

    // Fixed editor viewport; tweak as you like
    canvas.width = 400;
    canvas.height = 300;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Compute how the image fits inside the canvas
    const { drawW, drawH } = getFitTransform(image, canvas);



    // Draw with transforms
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

    ctx.filter = `
      brightness(${filters.brightness}%)
      contrast(${filters.contrast}%)
      saturate(${filters.saturation}%)
      blur(${filters.blur}px)
      hue-rotate(${filters.hue}deg)
    `;

    // Because we translated to center, draw relative to center
    ctx.drawImage(image, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    // If crop mode is on, paint an overlay with a "window" and border
    if (cropMode && (cropArea.width > 0 && cropArea.height > 0)) {
      ctx.save();
      // Dim entire canvas
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      // Clear crop window
      ctx.clearRect(cropArea.x, cropArea.y, cropArea.width, cropArea.height);
      // Stroke the crop border
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(cropArea.x, cropArea.y, cropArea.width, cropArea.height);
      ctx.restore();
    }
  };

  // Fit image inside canvas, returning draw rect in canvas space
  const getFitTransform = (img: HTMLImageElement, canvas: HTMLCanvasElement) => {
    const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const drawX = (canvas.width - drawW) / 2;  // top-left x (canvas space)
    const drawY = (canvas.height - drawH) / 2; // top-left y
    return { drawX, drawY, drawW, drawH, scale };
  };

  // Mouse interactions for crop
  const onMouseDown = (e: React.MouseEvent) => {
    if (!cropMode) return;
    const rect = (e.target as HTMLCanvasElement).getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    dragStartRef.current = { x, y };
    setIsDraggingCrop(true);
    setCropArea({ x, y, width: 0, height: 0 });
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!cropMode || !isDraggingCrop || !dragStartRef.current) return;
    const rect = (e.target as HTMLCanvasElement).getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const sx = Math.min(dragStartRef.current.x, x);
    const sy = Math.min(dragStartRef.current.y, y);
    const w = Math.abs(x - dragStartRef.current.x);
    const h = Math.abs(y - dragStartRef.current.y);
    setCropArea({ x: sx, y: sy, width: w, height: h });
  };

  const onMouseUp = () => {
    if (!cropMode) return;
    setIsDraggingCrop(false);
    dragStartRef.current = null;
  };

  // Convert canvas-space crop rect → image pixel rect and commit
  const applyCrop = () => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    // If no area was drawn, do nothing
    if (cropArea.width < 2 || cropArea.height < 2) return;

    const { drawX, drawY, scale } = getFitTransform(image, canvas);

    // Map canvas-space crop box to ORIGINAL image pixels
    const sx = Math.max(0, Math.floor((cropArea.x - drawX) / scale));
    const sy = Math.max(0, Math.floor((cropArea.y - drawY) / scale));
    const sw = Math.max(1, Math.floor(cropArea.width / scale));
    const sh = Math.max(1, Math.floor(cropArea.height / scale));

    // Clamp to image bounds
    const clampedSX = Math.min(Math.max(0, sx), image.width - 1);
    const clampedSY = Math.min(Math.max(0, sy), image.height - 1);
    const clampedSW = Math.min(sw, image.width - clampedSX);
    const clampedSH = Math.min(sh, image.height - clampedSY);

    // Draw cropped region to a temp canvas and replace working image
    const temp = document.createElement('canvas');
    temp.width = clampedSW;
    temp.height = clampedSH;
    const tctx = temp.getContext('2d')!;
    tctx.drawImage(
      image,
      clampedSX, clampedSY, clampedSW, clampedSH,
      0, 0, clampedSW, clampedSH
    );

    const cropped = new Image();
    cropped.onload = () => {
      setImage(cropped);
      // exit crop mode; reset rect
      setCropMode(false);
      setCropArea({ x: 0, y: 0, width: 0, height: 0 });
    };
    cropped.src = temp.toDataURL();
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const editedImageUrl = canvas.toDataURL('image/png');
    onSave(editedImageUrl);
    onClose();
  };

  const resetFilters = () => {
    setFilters({ brightness: 100, contrast: 100, saturation: 100, blur: 0, hue: 0 });
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
  };

  const presetFilters = [
    { name: 'Original', filters: { brightness: 100, contrast: 100, saturation: 100, blur: 0, hue: 0 } },
    { name: 'Vintage',  filters: { brightness: 110, contrast: 120, saturation: 80,  blur: 0, hue: 20 } },
    { name: 'Cool',     filters: { brightness: 105, contrast: 110, saturation: 120, blur: 0, hue: 200 } },
    { name: 'Warm',     filters: { brightness: 110, contrast: 105, saturation: 110, blur: 0, hue: 15 } },
    { name: 'B&W',      filters: { brightness: 100, contrast: 120, saturation: 0,   blur: 0, hue: 0 } },
    { name: 'Blur',     filters: { brightness: 100, contrast: 100, saturation: 100, blur: 3, hue: 0 } },
  ];

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-[90%] max-w-6xl h-[90%] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-800">Image Editor</h2>
          <button title="close" onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600">
            <LuX size={20} />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Canvas Area */}
          <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 p-4">
            <div className="relative">
              <canvas
                ref={canvasRef}
                className="border border-slate-300 rounded-lg shadow-lg bg-white"
                style={{ maxWidth: '100%', maxHeight: '100%', cursor: cropMode ? 'crosshair' : 'default' }}
                onMouseDown={onMouseDown}
                onMouseMove={onMouseMove}
                onMouseUp={onMouseUp}
              />
            </div>

            {/* Crop controls inline under canvas when active */}
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => {
                  // toggle crop mode & clear any stale rect
                  setCropMode((v) => !v);
                  setCropArea({ x: 0, y: 0, width: 0, height: 0 });
                }}
                className={`px-3 py-2 rounded-lg text-sm ${cropMode ? 'bg-blue-600 text-white' : 'bg-slate-100 hover:bg-slate-200'}`}
              >
                {cropMode ? 'Exit Crop' : 'Crop'}
              </button>
              <button
                onClick={applyCrop}
                disabled={!cropMode || cropArea.width < 2 || cropArea.height < 2}
                className="px-3 py-2 rounded-lg text-sm bg-emerald-600 text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Apply Crop
              </button>
              <button
                onClick={() => {
                  setCropMode(false);
                  setCropArea({ x: 0, y: 0, width: 0, height: 0 });
                }}
                disabled={!cropMode}
                className="px-3 py-2 rounded-lg text-sm bg-slate-100 hover:bg-slate-200 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>

          {/* Controls Panel */}
          <div className="w-80 bg-white border-l border-slate-200 flex flex-col">
            {/* Transform Controls */}
            <div className="p-4 border-b border-slate-200">
              <h3 className="font-medium text-slate-800 mb-3">Transform</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setRotation((r) => r + 90)}
                  className="flex-1 p-2 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center justify-center gap-1"
                >
                  <LuRotateCw size={16} />
                  <span className="text-sm">Rotate</span>
                </button>
                <button
                  title="flip"
                  onClick={() => setFlipH((v) => !v)}
                  className={`flex-1 p-2 rounded-lg flex items-center justify-center gap-1 ${
                    flipH ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 hover:bg-slate-200'
                  }`}
                >
                  <LuFlipHorizontal size={16} />
                </button>
                <button
                  title="flipv"
                  onClick={() => setFlipV((v) => !v)}
                  className={`flex-1 p-2 rounded-lg flex items-center justify-center gap-1 ${
                    flipV ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 hover:bg-slate-200'
                  }`}
                >
                  <LuFlipVertical size={16} />
                </button>
              </div>
            </div>

            {/* Filter Presets */}
            <div className="p-4 border-b border-slate-200">
              <h3 className="font-medium text-slate-800 mb-3">Presets</h3>
              <div className="grid grid-cols-2 gap-2">
                {presetFilters.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => setFilters(preset.filters)}
                    className="p-2 text-sm bg-slate-100 hover:bg-slate-200 rounded-lg transition"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Manual Filters */}
            <div className="p-4 border-b border-slate-200 flex-1 overflow-y-auto">
              <h3 className="font-medium text-slate-800 mb-3">Adjust</h3>
              <div className="space-y-4">
                {Object.entries(filters).map(([key, value]) => (
                  <div key={key}>
                    <label className="block text-sm text-slate-600 mb-1 capitalize">
                      {key}: {value}
                      {key === 'brightness' || key === 'contrast' || key === 'saturation'
                        ? '%'
                        : key === 'hue'
                        ? '°'
                        : 'px'}
                    </label>
                    <input
                      title="range"
                      type="range"
                      min={key === 'brightness' || key === 'contrast' || key === 'saturation' ? 0 : key === 'hue' ? -180 : 0}
                      max={key === 'brightness' || key === 'contrast' || key === 'saturation' ? 200 : key === 'hue' ? 180 : 10}
                      value={value}
                      onChange={(e) => setFilters((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Footer actions */}
            <div className="p-4 flex items-center justify-between gap-2">
              <button
                onClick={resetFilters}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm"
              >
                Reset
              </button>
              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  className="px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm inline-flex items-center gap-2"
                >
                  <LuDownload size={16} />
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
