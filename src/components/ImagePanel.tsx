import { useRef } from "react";
import { LuPin, LuPinOff, LuUpload } from "react-icons/lu";

type Props = {
  open: boolean;
  pinned: boolean;
  onPinToggle: () => void;
  onClose: () => void;
  images: string[];
  onUpload: (files: FileList) => void;
  onPick: (url: string) => void;
  onEdit?: (url: string) => void; // Add this prop
  onDelete?: (url: string) => void; 
};

export default function ImagePanel({
  open,
  pinned,
  onPinToggle,
  onClose,
  images,
  onUpload,
  onPick,
  onEdit, // Add this
  onDelete
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  if (!open) return null;

  return (
    <div
      className="absolute left-20 top-0 h-full w-[360px] bg-white border-r border-slate-200 shadow-2xl z-40 flex flex-col"
      onMouseLeave={() => {
        if (!pinned) onClose();
      }}
    >
      <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200">
        <div className="font-semibold text-slate-800">Images</div>
        <button
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
          title={pinned ? "Unpin" : "Pin"}
          onClick={onPinToggle}
        >
          {pinned ? <LuPin /> : <LuPinOff />}
        </button>
      </div>

      <div className="p-4 space-y-4 overflow-y-auto">
        <button
          className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 text-white hover:bg-violet-700 transition"
          onClick={() => inputRef.current?.click()}
        >
          <LuUpload className="text-lg" />
          Upload image
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => e.target.files && onUpload(e.target.files)}
        />

        {/* <div className="text-xs font-medium text-slate-500 uppercase">
          Previously used
        </div> */}
        {images.length === 0 ? (
          <div className="text-sm text-slate-500">
            No images yet. Upload to see them here.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {images.map((url, i) => (
              <div key={i} className="relative group">
                <div
                  className="aspect-square rounded-lg overflow-hidden border border-slate-200 hover:border-violet-500 hover:shadow cursor-pointer bg-center bg-cover"
                  style={{ backgroundImage: `url(${url})` }}
                  onClick={() => onPick(url)}
                  title="Add to canvas"
                />
                {/* Edit button overlay */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onPick(url);
                    }}
                    className="px-3 py-1 bg-white text-slate-700 rounded text-xs hover:bg-slate-100"
                    title="Add to canvas"
                  >
                    Add
                  </button>
                  {onEdit && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(url);
                      }}
                      className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 flex items-center gap-1"
                      title="Edit image"
                    >
                      {/* Replace LuEdit with a fallback icon if LuEdit is not imported */}
                      <span className="inline-block w-3 h-3 bg-blue-200 rounded-full mr-1" />
                      Edit
                    </button>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onDelete) onDelete(url);
                    }}
                    className="px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700"
                    title="Remove from library"
                  >
                    Del
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
