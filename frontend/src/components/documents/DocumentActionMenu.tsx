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
  document,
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
  const canEdit =
    document.myAccess === "OWNER" || document.myAccess === "EDITOR";

  const canManage = document.myAccess === "OWNER";

  return (
    <div className="relative">
      <details className="group">
        <summary
          className="
            flex
            h-8
            w-8
            cursor-pointer
            list-none
            items-center
            justify-center
            rounded-lg
            text-slate-400
            transition-colors
            hover:bg-slate-100
            hover:text-slate-700
            [&::-webkit-details-marker]:hidden
          "
          title="More options"
        >
          <MoreHorizontal className="h-4 w-4" />
        </summary>

        <div
          className="
            absolute
            right-0
            top-full
            z-30
            mt-2
            w-52
            overflow-hidden
            rounded-xl
            border
            border-slate-200
            bg-white
            p-1.5
            shadow-lg
          "
        >
          {/* ============================================================
              VIEW
          ============================================================ */}

          {onView && (
            <button
              type="button"
              onClick={() => onView(document)}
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

          {/* ============================================================
              DOWNLOAD
          ============================================================ */}

          {onDownload && (
            <button
              type="button"
              onClick={() => onDownload(document)}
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

          {/* ============================================================
              AI METADATA
          ============================================================ */}

          {onAIMetadata && (
            <>
              <div className="my-1 border-t border-slate-100" />

              <button
                type="button"
                onClick={() => onAIMetadata(document)}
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

          {/* ============================================================
              EDIT ACTIONS
          ============================================================ */}

          {canEdit && (onRename || onMove || onReplace || onVersionHistory) && (
            <>
              <div className="my-1 border-t border-slate-100" />

              {/* RENAME */}

              {onRename && (
                <button
                  type="button"
                  onClick={() => onRename(document)}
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

              {/* MOVE */}

              {onMove && (
                <button
                  type="button"
                  onClick={() => onMove(document)}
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

              {/* REPLACE */}

              {onReplace && (
                <button
                  type="button"
                  onClick={() => onReplace(document)}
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

              {/* VERSION HISTORY */}

              {onVersionHistory && (
                <button
                  type="button"
                  onClick={() => onVersionHistory(document)}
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

          {/* ============================================================
              SHARING
          ============================================================ */}

          {canManage && (onShare || onManageAccess) && (
            <>
              <div className="my-1 border-t border-slate-100" />

              {/* SHARE */}

              {onShare && (
                <button
                  type="button"
                  onClick={() => onShare(document)}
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

              {/* MANAGE ACCESS */}

              {onManageAccess && (
                <button
                  type="button"
                  onClick={() => onManageAccess(document)}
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

          {/* ============================================================
              MANAGEMENT ACTIONS
          ============================================================ */}

          {canManage && (onReprocess || onDelete) && (
            <>
              <div className="my-1 border-t border-slate-100" />

              {/* REPROCESS */}

              {onReprocess && (
                <button
                  type="button"
                  onClick={() => onReprocess(document)}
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

              {/* DELETE */}

              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(document)}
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
                  <span>Delete</span>
                </button>
              )}
            </>
          )}
        </div>
      </details>
    </div>
  );
};

export default DocumentActionMenu;
