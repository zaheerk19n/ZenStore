import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {
  Download,
  Eye,
  MoreHorizontal,
  Pencil,
  RefreshCw,
  Trash2,
  FolderInput,
  FileUp,
  History,
  Share2,
  Users,
  Sparkles,
} from "lucide-react";

import type { Document } from "../../redux/features/documents/documentTypes";

interface DocumentActionMenuProps {
  document: Document;

  onView?: (document: Document) => void;
  onDownload?: (document: Document) => void;

  onVersionHistory?: (document: Document) => void;
  onReplace?: (document: Document) => void;
  onRename?: (document: Document) => void;
  onMove?: (document: Document) => void;

  onAIMetadata?: (document: Document) => void;
  onReprocess?: (document: Document) => void;

  onDelete?: (document: Document) => void;

  onShare?: (document: Document) => void;
  onManageAccess?: (document: Document) => void;
}

const DocumentActionMenu = ({
  document: file,
  onView,
  onDownload,
  onVersionHistory,
  onReplace,
  onRename,
  onMove,
  onAIMetadata,
  onReprocess,
  onDelete,
  onShare,
  onManageAccess,
}: DocumentActionMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);

  const [menuPosition, setMenuPosition] = useState({
    top: 0,
    left: 0,
  });

  const canEdit = file.myAccess === "OWNER" || file.myAccess === "EDITOR";

  const canManage = file.myAccess === "OWNER";

  // -------------------------------------------------------------------------
  // CALCULATE MENU POSITION
  // -------------------------------------------------------------------------

  const updateMenuPosition = () => {
    if (!buttonRef.current) {
      return;
    }

    const rect = buttonRef.current.getBoundingClientRect();

    const menuWidth = 208;
    const spacing = 8;

    let left = rect.right - menuWidth;

    // Keep menu inside the left side of the viewport
    if (left < spacing) {
      left = spacing;
    }

    // Keep menu inside the right side of the viewport
    if (left + menuWidth > window.innerWidth - spacing) {
      left = window.innerWidth - menuWidth - spacing;
    }

    // ALWAYS BELOW THE BUTTON
    const top = rect.bottom + spacing;

    setMenuPosition({
      top,
      left,
    });
  };

  // -------------------------------------------------------------------------
  // OPEN MENU
  // -------------------------------------------------------------------------

  const handleToggle = () => {
    if (!isOpen) {
      updateMenuPosition();
    }

    setIsOpen((previous) => !previous);
  };

  // -------------------------------------------------------------------------
  // CLOSE MENU
  // -------------------------------------------------------------------------

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;

      if (buttonRef.current && !buttonRef.current.contains(target)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    const handleScroll = () => {
      updateMenuPosition();
    };

    const handleResize = () => {
      updateMenuPosition();
    };

    // IMPORTANT:
    // Use window.document, not document,
    // because "document" is your prop name.
    window.document.addEventListener("mousedown", handleOutsideClick);

    window.document.addEventListener("keydown", handleEscape);

    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);

    return () => {
      window.document.removeEventListener("mousedown", handleOutsideClick);

      window.document.removeEventListener("keydown", handleEscape);

      window.removeEventListener("scroll", handleScroll, true);

      window.removeEventListener("resize", handleResize);
    };
  }, [isOpen]);

  // -------------------------------------------------------------------------
  // ACTION HANDLER
  // -------------------------------------------------------------------------

  const runAction = (action?: (document: Document) => void) => {
    if (!action) {
      return;
    }

    setIsOpen(false);
    action(file);
  };

  // -------------------------------------------------------------------------
  // MENU
  // -------------------------------------------------------------------------

  const menu = isOpen
    ? createPortal(
        <div
          className="
            fixed
            z-9999
            w-52
            overflow-hidden
            rounded-xl
            border
            border-slate-200
            bg-white
            p-1.5
            shadow-xl
          "
          style={{
            top: menuPosition.top,
            left: menuPosition.left,
          }}
          onMouseDown={(event) => {
            event.stopPropagation();
          }}
        >
          {/* VIEW */}

          {onView && (
            <button
              type="button"
              onClick={() => runAction(onView)}
              className="
                flex
                w-full
                items-center
                gap-2.5
                rounded-lg
                px-3
                py-2
                text-left
                text-sm
                text-slate-600
                transition-colors
                hover:bg-slate-50
                hover:text-slate-800
              "
            >
              <Eye className="h-4 w-4 text-slate-400" />
              <span>View</span>
            </button>
          )}

          {/* DOWNLOAD */}

          {onDownload && (
            <button
              type="button"
              onClick={() => runAction(onDownload)}
              className="
                flex
                w-full
                items-center
                gap-2.5
                rounded-lg
                px-3
                py-2
                text-left
                text-sm
                text-slate-600
                transition-colors
                hover:bg-slate-50
                hover:text-slate-800
              "
            >
              <Download className="h-4 w-4 text-slate-400" />
              <span>Download</span>
            </button>
          )}

          {/* AI METADATA */}

          {onAIMetadata && (
            <>
              <div className="my-1 border-t border-slate-100" />

              <button
                type="button"
                onClick={() => runAction(onAIMetadata)}
                className="
                  flex
                  w-full
                  items-center
                  gap-2.5
                  rounded-lg
                  px-3
                  py-2
                  text-left
                  text-sm
                  text-slate-600
                  transition-colors
                  hover:bg-teal-50
                  hover:text-teal-700
                "
              >
                <Sparkles className="h-4 w-4 text-teal-500" />
                <span>AI Metadata</span>
              </button>
            </>
          )}

          {/* EDIT ACTIONS */}

          {canEdit && (onRename || onMove || onReplace || onVersionHistory) && (
            <>
              <div className="my-1 border-t border-slate-100" />

              {onRename && (
                <button
                  type="button"
                  onClick={() => runAction(onRename)}
                  className="
                      flex
                      w-full
                      items-center
                      gap-2.5
                      rounded-lg
                      px-3
                      py-2
                      text-left
                      text-sm
                      text-slate-600
                      transition-colors
                      hover:bg-slate-50
                      hover:text-slate-800
                    "
                >
                  <Pencil className="h-4 w-4 text-slate-400" />
                  <span>Rename</span>
                </button>
              )}

              {onMove && (
                <button
                  type="button"
                  onClick={() => runAction(onMove)}
                  className="
                      flex
                      w-full
                      items-center
                      gap-2.5
                      rounded-lg
                      px-3
                      py-2
                      text-left
                      text-sm
                      text-slate-600
                      transition-colors
                      hover:bg-slate-50
                      hover:text-slate-800
                    "
                >
                  <FolderInput className="h-4 w-4 text-slate-400" />
                  <span>Move</span>
                </button>
              )}

              {onReplace && (
                <button
                  type="button"
                  onClick={() => runAction(onReplace)}
                  className="
                      flex
                      w-full
                      items-center
                      gap-2.5
                      rounded-lg
                      px-3
                      py-2
                      text-left
                      text-sm
                      text-slate-600
                      transition-colors
                      hover:bg-slate-50
                      hover:text-slate-800
                    "
                >
                  <FileUp className="h-4 w-4 text-slate-400" />
                  <span>Replace</span>
                </button>
              )}

              {onVersionHistory && (
                <button
                  type="button"
                  onClick={() => runAction(onVersionHistory)}
                  className="
                      flex
                      w-full
                      items-center
                      gap-2.5
                      rounded-lg
                      px-3
                      py-2
                      text-left
                      text-sm
                      text-slate-600
                      transition-colors
                      hover:bg-slate-50
                      hover:text-slate-800
                    "
                >
                  <History className="h-4 w-4 text-slate-400" />
                  <span>Version History</span>
                </button>
              )}
            </>
          )}

          {/* SHARING */}

          {canManage && (onShare || onManageAccess) && (
            <>
              <div className="my-1 border-t border-slate-100" />

              {onShare && (
                <button
                  type="button"
                  onClick={() => runAction(onShare)}
                  className="
                    flex
                    w-full
                    items-center
                    gap-2.5
                    rounded-lg
                    px-3
                    py-2
                    text-left
                    text-sm
                    text-slate-600
                    transition-colors
                    hover:bg-teal-50
                    hover:text-teal-700
                  "
                >
                  <Share2 className="h-4 w-4 text-teal-500" />
                  <span>Share</span>
                </button>
              )}

              {onManageAccess && (
                <button
                  type="button"
                  onClick={() => runAction(onManageAccess)}
                  className="
                    flex
                    w-full
                    items-center
                    gap-2.5
                    rounded-lg
                    px-3
                    py-2
                    text-left
                    text-sm
                    text-slate-600
                    transition-colors
                    hover:bg-teal-50
                    hover:text-teal-700
                  "
                >
                  <Users className="h-4 w-4 text-teal-500" />
                  <span>Manage Access</span>
                </button>
              )}
            </>
          )}

          {/* MANAGEMENT */}

          {canManage && (onReprocess || onDelete) && (
            <>
              <div className="my-1 border-t border-slate-100" />

              {onReprocess && (
                <button
                  type="button"
                  onClick={() => runAction(onReprocess)}
                  className="
                    flex
                    w-full
                    items-center
                    gap-2.5
                    rounded-lg
                    px-3
                    py-2
                    text-left
                    text-sm
                    text-slate-600
                    transition-colors
                    hover:bg-slate-50
                    hover:text-slate-800
                  "
                >
                  <RefreshCw className="h-4 w-4 text-slate-400" />
                  <span>Reprocess</span>
                </button>
              )}

              {onDelete && (
                <button
                  type="button"
                  onClick={() => runAction(onDelete)}
                  className="
                    flex
                    w-full
                    items-center
                    gap-2.5
                    rounded-lg
                    px-3
                    py-2
                    text-left
                    text-sm
                    text-red-600
                    transition-colors
                    hover:bg-red-50
                  "
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Move to Trash</span>
                </button>
              )}
            </>
          )}
        </div>,
        window.document.body,
      )
    : null;

  return (
    <>
      {/* BUTTON STAYS INSIDE THE FILE CARD */}

      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        className="
          flex
          h-8
          w-8
          cursor-pointer
          items-center
          justify-center
          rounded-lg
          text-slate-400
          transition-colors
          hover:bg-slate-100
          hover:text-slate-700
        "
        title="More options"
        aria-label={`More options for ${file.name}`}
        aria-expanded={isOpen}
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>

      {/* MENU IS RENDERED DIRECTLY UNDER BODY */}

      {menu}
    </>
  );
};

export default DocumentActionMenu;
