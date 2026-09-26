import { useState } from "react";
import {
  Folder,
  ChevronRight,
  MoreHorizontal,
  Pencil,
  Move,
  Trash2,
} from "lucide-react";

interface FolderCardProps {
  id: string;
  name: string;
  onClick: (folderId: string) => void;
  onRename?: (folderId: string, name: string) => void;
  onMove?: (folderId: string, name: string) => void;
  onDelete?: (folderId: string, name: string) => void;
}

const FolderCard = ({
  id,
  name,
  onClick,
  onRename,
  onMove,
  onDelete,
}: FolderCardProps) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleCardClick = () => {
    if (menuOpen) {
      setMenuOpen(false);
      return;
    }

    onClick(id);
  };

  const handleAction = (action?: (folderId: string, name: string) => void) => {
    setMenuOpen(false);
    action?.(id, name);
  };

  return (
    <div
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick(id);
        }
      }}
      className="
        group
        relative
        flex
        items-center
        justify-between
        gap-4
        rounded-xl
        border
        border-slate-200
        bg-white
        p-4
        text-left
        shadow-sm
        transition-all
        duration-200
        hover:-translate-y-0.5
        hover:border-teal-200
        hover:shadow-md
        cursor-pointer
        focus:outline-none
        focus:ring-2
        focus:ring-teal-500/30
      "
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className="
            flex h-11 w-11 shrink-0 items-center justify-center
            rounded-lg bg-teal-50 text-teal-600 transition-colors
            group-hover:bg-teal-100
          "
        >
          <Folder className="h-5 w-5" />
        </div>

        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-slate-800">
            {name}
          </h3>

          <p className="mt-0.5 text-xs text-slate-400">Open folder</p>
        </div>
      </div>

      <div className="relative flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            setMenuOpen((previous) => !previous);
          }}
          className="
            rounded-lg p-1.5 text-slate-400
            opacity-0 transition-all
            hover:bg-slate-100 hover:text-slate-700
            group-hover:opacity-100
          "
          aria-label={`Actions for ${name}`}
          aria-expanded={menuOpen}
        >
          <MoreHorizontal className="h-5 w-5" />
        </button>

        <ChevronRight
          className="
            h-5 w-5 shrink-0 text-slate-300 transition-all duration-200
            group-hover:translate-x-0.5 group-hover:text-teal-500
          "
        />

        {menuOpen && (
          <div
            onClick={(event) => event.stopPropagation()}
            className="
              absolute right-0 top-9 z-20 w-40
              rounded-xl border border-slate-200
              bg-white p-1.5 shadow-lg
            "
          >
            <button
              type="button"
              onClick={() => handleAction(onRename)}
              className="
                flex w-full items-center gap-2 rounded-lg
                px-3 py-2 text-left text-xs font-medium
                text-slate-700 transition-colors
                hover:bg-slate-50
              "
            >
              <Pencil className="h-4 w-4 text-slate-500" />
              Rename
            </button>

            <button
              type="button"
              onClick={() => handleAction(onMove)}
              className="
                flex w-full items-center gap-2 rounded-lg
                px-3 py-2 text-left text-xs font-medium
                text-slate-700 transition-colors
                hover:bg-slate-50
              "
            >
              <Move className="h-4 w-4 text-slate-500" />
              Move
            </button>

            <div className="my-1 border-t border-slate-100" />

            <button
              type="button"
              onClick={() => handleAction(onDelete)}
              className="
                flex w-full items-center gap-2 rounded-lg
                px-3 py-2 text-left text-xs font-medium
                text-red-600 transition-colors
                hover:bg-red-50
              "
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FolderCard;
