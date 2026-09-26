import { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Folder,
  Loader2,
  Move,
  X,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "../../redux/hooks";

import {
  fetchFolderChildren,
  fetchRootFolders,
  moveFolder,
} from "../../redux/features/folders/folderSlice";

import {
  selectFolders,
  selectFolderUpdating,
  selectFolderChildrenLoading,
} from "../../redux/features/folders/folderSelectors";

import type { Folder as FolderType } from "../../redux/features/folders/folderTypes";

import { showToast } from "../../redux/features/toast/toastSlice";

interface MoveFolderModalProps {
  isOpen: boolean;
  folderId: string;
  folderName: string;
  onClose: () => void;
  onSuccess?: () => void;
}

const MoveFolderModal = ({
  isOpen,
  folderId,
  folderName,
  onClose,
  onSuccess,
}: MoveFolderModalProps) => {
  const dispatch = useAppDispatch();

  const folders = useAppSelector(selectFolders);

  const updating = useAppSelector(selectFolderUpdating);
  const childrenLoading = useAppSelector(
    selectFolderChildrenLoading
  );

  const [selectedParentId, setSelectedParentId] = useState<
    string | null
  >(null);

  const [expandedFolders, setExpandedFolders] = useState<
    Set<string>
  >(new Set());

  const [childrenByParent, setChildrenByParent] = useState<
    Record<string, FolderType[]>
  >({});

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setSelectedParentId(null);
    setExpandedFolders(new Set());
    setChildrenByParent({});

    dispatch(fetchRootFolders());
  }, [isOpen, dispatch]);

  // -------------------------------------------------------------------------
  // LOAD CHILDREN
  // -------------------------------------------------------------------------

  const loadChildren = async (parentId: string) => {
    const result = await dispatch(
      fetchFolderChildren(parentId)
    );

    if (fetchFolderChildren.fulfilled.match(result)) {
      setChildrenByParent((previous) => ({
        ...previous,
        [parentId]: result.payload,
      }));
    }
  };

  // -------------------------------------------------------------------------
  // TOGGLE FOLDER
  // -------------------------------------------------------------------------

  const handleToggleFolder = async (folderIdToExpand: string) => {
    if (expandedFolders.has(folderIdToExpand)) {
      setExpandedFolders((previous) => {
        const next = new Set(previous);
        next.delete(folderIdToExpand);
        return next;
      });

      return;
    }

    setExpandedFolders((previous) => {
      const next = new Set(previous);
      next.add(folderIdToExpand);
      return next;
    });

    if (!childrenByParent[folderIdToExpand]) {
      await loadChildren(folderIdToExpand);
    }
  };

  // -------------------------------------------------------------------------
  // SELECT DESTINATION
  // -------------------------------------------------------------------------

  const handleSelectDestination = (parentId: string | null) => {
    if (parentId === folderId) {
      return;
    }

    setSelectedParentId(parentId);
  };

  // -------------------------------------------------------------------------
  // MOVE
  // -------------------------------------------------------------------------

  const handleMove = async () => {
    // Never allow moving a folder into itself.
    if (selectedParentId === folderId) {
      return;
    }

    try {
      await dispatch(
        moveFolder({
          folderId,
          data: {
            parentId: selectedParentId,
          },
        })
      ).unwrap();

      dispatch(
        showToast({
          type: "success",
          message: "Folder moved successfully.",
        })
      );

      onSuccess?.();
      onClose();
    } catch {
      dispatch(
        showToast({
          type: "error",
          message: "Failed to move folder.",
        })
      );
    }
  };

  // -------------------------------------------------------------------------
  // FOLDER TREE
  // -------------------------------------------------------------------------

  const renderFolder = (
    folder: FolderType,
    level: number = 0
  ) => {
    // Do not allow moving the folder into itself.
    if (folder.id === folderId) {
      return null;
    }

    const isExpanded = expandedFolders.has(folder.id);
    const isSelected = selectedParentId === folder.id;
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
            disabled={updating}
            onClick={() => handleToggleFolder(folder.id)}
            className="
              flex
              h-9
              w-7
              shrink-0
              items-center
              justify-center
              rounded-lg
              text-slate-300
              transition-colors
              hover:bg-slate-100
              hover:text-slate-500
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
            disabled={updating}
            onClick={() =>
              handleSelectDestination(folder.id)
            }
            className={`
              flex
              min-w-0
              flex-1
              items-center
              justify-between
              rounded-lg
              px-3
              py-2.5
              text-left
              transition-colors
              ${
                isSelected
                  ? "bg-teal-50 text-teal-700"
                  : "text-slate-600 hover:bg-slate-50"
              }
            `}
          >
            <div className="flex min-w-0 items-center gap-3">
              <Folder
                className={`
                  h-5
                  w-5
                  shrink-0
                  ${
                    isSelected
                      ? "text-teal-600"
                      : "text-slate-400"
                  }
                `}
              />

              <span className="truncate text-sm font-medium">
                {folder.name}
              </span>
            </div>

            {isSelected && (
              <span className="ml-2 shrink-0 text-xs font-medium text-teal-600">
                Selected
              </span>
            )}
          </button>
        </div>

        {isExpanded && (
          <div>
            {childrenLoading && !childrenByParent[folder.id] ? (
              <div
                className="flex items-center gap-2 py-2 text-xs text-slate-400"
                style={{
                  paddingLeft: `${(level + 1) * 20 + 28}px`,
                }}
              >
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Loading...
              </div>
            ) : children.length === 0 ? (
              <p
                className="py-2 text-xs text-slate-400"
                style={{
                  paddingLeft: `${(level + 1) * 20 + 28}px`,
                }}
              >
                Empty folder
              </p>
            ) : (
              children.map((child) =>
                renderFolder(child, level + 1)
              )
            )}
          </div>
        )}
      </div>
    );
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="
        fixed
        inset-0
        z-50
        flex
        items-center
        justify-center
        bg-slate-900/40
        px-4
        backdrop-blur-sm
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !updating) {
          onClose();
        }
      }}
    >
      <div
        className="
          w-full
          max-w-md
          overflow-hidden
          rounded-2xl
          border
          border-slate-200
          bg-white
          shadow-xl
        "
        role="dialog"
        aria-modal="true"
        aria-labelledby="move-folder-title"
      >
        {/* Header */}
        <div
          className="
            flex
            items-center
            justify-between
            border-b
            border-slate-100
            px-6
            py-4
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-lg
                bg-teal-50
                text-teal-600
              "
            >
              <Move className="h-5 w-5" />
            </div>

            <div>
              <h2
                id="move-folder-title"
                className="text-base font-semibold text-slate-800"
              >
                Move Folder
              </h2>

              <p className="text-xs text-slate-400">
                Choose a destination
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={updating}
            className="
              rounded-lg
              p-2
              text-slate-400
              transition-colors
              hover:bg-slate-100
              hover:text-slate-600
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-5">
          <div
            className="
              mb-4
              rounded-lg
              bg-slate-50
              px-4
              py-3
            "
          >
            <p className="text-xs text-slate-400">
              Moving
            </p>

            <div className="mt-1 flex items-center gap-2">
              <Folder className="h-4 w-4 text-teal-500" />

              <p className="truncate text-sm font-medium text-slate-700">
                {folderName}
              </p>
            </div>
          </div>

          <p className="mb-2 text-sm font-medium text-slate-700">
            Destination
          </p>

          <div
            className="
              max-h-72
              space-y-1
              overflow-y-auto
              rounded-xl
              border
              border-slate-200
              p-2
            "
          >
            {/* Root */}
            <button
              type="button"
              disabled={updating}
              onClick={() => handleSelectDestination(null)}
              className={`
                flex
                w-full
                items-center
                justify-between
                rounded-lg
                px-3
                py-2.5
                text-left
                transition-colors
                ${
                  selectedParentId === null
                    ? "bg-teal-50 text-teal-700"
                    : "text-slate-600 hover:bg-slate-50"
                }
              `}
            >
              <div className="flex items-center gap-3">
                <Folder
                  className={`
                    h-5
                    w-5
                    ${
                      selectedParentId === null
                        ? "text-teal-600"
                        : "text-slate-400"
                    }
                  `}
                />

                <span className="text-sm font-medium">
                  All Documents
                </span>
              </div>

              {selectedParentId === null && (
                <span className="text-xs font-medium text-teal-600">
                  Selected
                </span>
              )}
            </button>

            {/* Root folders */}
            {folders
              .filter((folder) => folder.id !== folderId)
              .map((folder) => renderFolder(folder))}

            {folders.length === 0 && (
              <div className="px-3 py-6 text-center">
                <Folder className="mx-auto h-8 w-8 text-slate-300" />

                <p className="mt-2 text-sm text-slate-500">
                  No other folders available
                </p>
              </div>
            )}
          </div>

          {selectedParentId && (
            <div className="mt-3 rounded-lg bg-teal-50 px-3 py-2">
              <p className="text-xs text-teal-700">
                Folder will be moved into the selected destination.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="
            flex
            items-center
            justify-end
            gap-3
            border-t
            border-slate-100
            bg-slate-50/50
            px-6
            py-4
          "
        >
          <button
            type="button"
            onClick={onClose}
            disabled={updating}
            className="
              rounded-lg
              px-4
              py-2
              text-sm
              font-medium
              text-slate-600
              transition-colors
              hover:bg-slate-100
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleMove}
            disabled={updating}
            className="
              flex
              items-center
              gap-2
              rounded-lg
              bg-teal-600
              px-4
              py-2
              text-sm
              font-medium
              text-white
              transition-colors
              hover:bg-teal-700
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            {updating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Moving...
              </>
            ) : (
              <>
                <Move className="h-4 w-4" />
                Move Folder
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
export default MoveFolderModal;