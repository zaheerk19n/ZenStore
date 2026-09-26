import { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  FileText,
  Folder,
  FolderOpen,
  Loader2,
  Move,
  X,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "../../redux/hooks";

import {
  fetchFolderChildren,
  fetchRootFolders,
} from "../../redux/features/folders/folderSlice";

import {
  selectFolderChildrenLoading,
  selectFolders,
} from "../../redux/features/folders/folderSelectors";

import { moveDocument } from "../../redux/features/documents/documentSlice";

import { selectDocumentError } from "../../redux/features/documents/documentSelectors";

import type { Folder as FolderType } from "../../redux/features/folders/folderTypes";

interface MoveDocumentModalProps {
  isOpen: boolean;
  documentId: string | null;
  documentName: string;
  currentFolderId: string | null;
  onClose: () => void;
  onSuccess?: () => void;
}

const MoveDocumentModal = ({
  isOpen,
  documentId,
  documentName,
  currentFolderId,
  onClose,
  onSuccess,
}: MoveDocumentModalProps) => {
  const dispatch = useAppDispatch();

  const rootFolders = useAppSelector(selectFolders);

  const childrenLoading = useAppSelector(
    selectFolderChildrenLoading
  );

  const error = useAppSelector(selectDocumentError);

  const [selectedFolderId, setSelectedFolderId] =
    useState<string | null>(currentFolderId);

  const [expandedFolders, setExpandedFolders] = useState<
    Set<string>
  >(new Set());

  const [childrenByParent, setChildrenByParent] = useState<
    Record<string, FolderType[]>
  >({});

  const [moving, setMoving] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setSelectedFolderId(currentFolderId);
    setExpandedFolders(new Set());
    setChildrenByParent({});
  }, [isOpen, currentFolderId]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (rootFolders.length === 0) {
      dispatch(fetchRootFolders());
    }
  }, [dispatch, isOpen, rootFolders.length]);

  if (!isOpen || !documentId) {
    return null;
  }

  const loadChildren = async (folderId: string) => {
    if (childrenByParent[folderId]) {
      return;
    }

    try {
      const result = await dispatch(
        fetchFolderChildren(folderId)
      ).unwrap();

      setChildrenByParent((previous) => ({
        ...previous,
        [folderId]: result,
      }));
    } catch {
      // Redux stores the folder error.
    }
  };

  const toggleFolder = async (folderId: string) => {
    const isExpanded = expandedFolders.has(folderId);

    if (isExpanded) {
      setExpandedFolders((previous) => {
        const next = new Set(previous);
        next.delete(folderId);
        return next;
      });

      return;
    }

    await loadChildren(folderId);

    setExpandedFolders((previous) => {
      const next = new Set(previous);
      next.add(folderId);
      return next;
    });
  };

  const handleSelectFolder = (folderId: string | null) => {
    if (folderId === currentFolderId) {
      return;
    }

    setSelectedFolderId(folderId);
  };

  const handleMove = async () => {
    if (
      !documentId ||
      selectedFolderId === currentFolderId
    ) {
      return;
    }

    try {
      setMoving(true);

      await dispatch(
        moveDocument({
          documentId,
          folderId: selectedFolderId,
        })
      ).unwrap();

      onSuccess?.();
      onClose();
    } catch {
      // Redux stores the error.
    } finally {
      setMoving(false);
    }
  };

  const renderFolder = (
    folder: FolderType,
    level = 0
  ): React.ReactNode => {
    const isExpanded = expandedFolders.has(folder.id);
    const isSelected = selectedFolderId === folder.id;
    const isCurrent = currentFolderId === folder.id;
    const children = childrenByParent[folder.id] ?? [];

    return (
      <div key={folder.id}>
        <div
          className="flex items-center"
          style={{
            paddingLeft: `${level * 20}px`,
          }}
        >
          <button
            type="button"
            onClick={() => toggleFolder(folder.id)}
            disabled={moving}
            className="
              flex h-9 w-7 items-center justify-center
              text-slate-400 transition-colors
              hover:text-slate-600
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
            aria-label={
              isExpanded
                ? `Collapse ${folder.name}`
                : `Expand ${folder.name}`
            }
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              handleSelectFolder(folder.id)
            }
            disabled={moving || isCurrent}
            className={`
              flex min-w-0 flex-1 items-center gap-2
              rounded-lg px-2 py-2 text-left
              transition-colors
              ${
                isCurrent
                  ? "cursor-not-allowed bg-slate-50 text-slate-400"
                  : isSelected
                    ? "bg-teal-50 text-teal-700"
                    : "text-slate-600 hover:bg-slate-50"
              }
              disabled:cursor-not-allowed
            `}
          >
            {isExpanded ? (
              <FolderOpen
                className={`
                  h-4 w-4 shrink-0
                  ${
                    isSelected
                      ? "text-teal-600"
                      : "text-slate-400"
                  }
                `}
              />
            ) : (
              <Folder
                className={`
                  h-4 w-4 shrink-0
                  ${
                    isSelected
                      ? "text-teal-600"
                      : "text-slate-400"
                  }
                `}
              />
            )}

            <span className="truncate text-sm">
              {folder.name}
            </span>

            {isCurrent && (
              <span className="ml-auto shrink-0 text-xs text-slate-400">
                Current
              </span>
            )}
          </button>
        </div>

        {isExpanded && (
          <div>
            {childrenLoading &&
            !childrenByParent[folder.id] ? (
              <div
                className="flex items-center gap-2 py-2 text-xs text-slate-400"
                style={{
                  paddingLeft: `${
                    (level + 1) * 20 + 28
                  }px`,
                }}
              >
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Loading...
              </div>
            ) : children.length > 0 ? (
              children.map((child) =>
                renderFolder(child, level + 1)
              )
            ) : (
              <div
                className="py-2 text-xs text-slate-400"
                style={{
                  paddingLeft: `${
                    (level + 1) * 20 + 28
                  }px`,
                }}
              >
                Empty folder
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className="
        fixed inset-0 z-50 flex items-center justify-center
        bg-slate-900/40 px-4 backdrop-blur-sm
      "
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !moving
        ) {
          onClose();
        }
      }}
    >
      <div
        className="
          w-full max-w-lg rounded-2xl border border-slate-200
          bg-white shadow-xl
        "
      >
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div
              className="
                flex h-10 w-10 items-center justify-center
                rounded-xl bg-teal-50
              "
            >
              <Move className="h-5 w-5 text-teal-600" />
            </div>

            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-slate-800">
                Move Document
              </h2>

              <div className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-500">
                <FileText className="h-3.5 w-3.5 shrink-0" />

                <span className="truncate">
                  {documentName}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={moving}
            className="
              rounded-lg p-2 text-slate-400
              transition-colors hover:bg-slate-100
              hover:text-slate-600
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* CONTENT */}
        <div className="px-6 py-5">
          <p className="mb-3 text-sm font-medium text-slate-700">
            Select destination folder
          </p>

          <div
            className="
              max-h-80 overflow-y-auto rounded-xl
              border border-slate-200 p-2
            "
          >
            {/* ROOT */}
            <button
              type="button"
              onClick={() =>
                handleSelectFolder(null)
              }
              disabled={
                moving || currentFolderId === null
              }
              className={`
                flex w-full items-center gap-2
                rounded-lg px-3 py-2.5 text-left
                transition-colors
                ${
                  selectedFolderId === null
                    ? "bg-teal-50 text-teal-700"
                    : currentFolderId === null
                      ? "cursor-not-allowed bg-slate-50 text-slate-400"
                      : "text-slate-600 hover:bg-slate-50"
                }
                disabled:cursor-not-allowed
              `}
            >
              <Folder
                className={`
                  h-4 w-4 shrink-0
                  ${
                    selectedFolderId === null
                      ? "text-teal-600"
                      : "text-slate-400"
                  }
                `}
              />

              <span className="text-sm">
                All Documents
              </span>

              {currentFolderId === null && (
                <span className="ml-auto text-xs text-slate-400">
                  Current
                </span>
              )}
            </button>

            <div className="mt-1">
              {rootFolders.map((folder) =>
                renderFolder(folder)
              )}
            </div>

            {rootFolders.length === 0 && (
              <div className="px-3 py-6 text-center text-sm text-slate-400">
                No folders available.
              </div>
            )}
          </div>

          {error && (
            <p className="mt-3 text-sm text-red-600">
              {error}
            </p>
          )}
        </div>

        {/* FOOTER */}
        <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={moving}
            className="
              rounded-xl border border-slate-200
              px-4 py-2.5 text-sm font-medium
              text-slate-600 transition-colors
              hover:bg-slate-50
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleMove}
            disabled={
              moving ||
              selectedFolderId === currentFolderId
            }
            className="
              flex items-center gap-2 rounded-xl
              bg-teal-600 px-4 py-2.5
              text-sm font-medium text-white
              transition-colors hover:bg-teal-700
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            {moving && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}

            {moving
              ? "Moving..."
              : "Move Document"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MoveDocumentModal;