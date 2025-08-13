import { LuLayoutGrid, LuPlus } from "react-icons/lu";

// type Props = {
//   pages: number;
//   activePage: number;
//   onAdd: () => void;
//   onGrid: () => void;
//   onSelect: (i: number) => void;
// };

export default function PagesBar({
    pages,
    activePage,
    onAdd,
    onGrid,
    onSelect,
  }: {
    pages: number;
    activePage: number;
    onAdd: () => void;
    onGrid: () => void;
    onSelect: (i: number) => void;
  }) {
    return (
      <footer className="h-18 bg-gradient-to-r from-slate-50 to-slate-100 border-t border-slate-200 px-6 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-4">
          <button
            onClick={onAdd}
            className="px-4 py-2.5 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium hover:from-blue-600 hover:to-purple-700 flex items-center gap-2 transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105"
            title="Add new page"
          >
            <LuPlus className="text-lg" /> Add Page
          </button>
          <div className="px-3 py-1.5 bg-slate-200 text-slate-700 text-sm font-medium rounded-lg">
            Pages: {pages}
          </div>
        </div>
  
        <div className="flex items-center gap-4">
          <button
            onClick={onGrid}
            className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 hover:border-slate-400 flex items-center gap-2 transition-all duration-200 font-medium shadow-sm hover:shadow-md"
            title="Grid view"
          >
            <LuLayoutGrid /> Grid View
          </button>
        </div>
  
        <div className="flex items-center gap-3 overflow-x-auto">
          {Array.from({ length: pages }).map((_, i) => (
            <button
              key={i}
              onClick={() => onSelect(i)}
              className={`w-12 h-16 border-2 rounded-lg bg-white shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105 relative ${
                i === activePage 
                  ? "border-blue-500 ring-2 ring-blue-500/30 shadow-blue-500/25" 
                  : "border-slate-200 hover:border-slate-300"
              }`}
              title={`Page ${i + 1}`}
            >
              {i === activePage && (
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border-2 border-white"></div>
              )}
              <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2">
                <span className="text-[10px] font-medium text-slate-600">
                  {i + 1}
                </span>
              </div>
            </button>
          ))}
        </div>
      </footer>
    );
  }
  
  