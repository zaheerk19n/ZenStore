import { useEffect, useState } from "react";
import { X, Folder } from "lucide-react";

import { useAppDispatch, useAppSelector } from "../../redux/hooks";

import {
  createFolder,
  clearFolderError,
} from "../../redux/features/folders/folderSlice";

import {
  selectActiveFolderId,
  selectFolderCreating,
  selectFolderError,
} from "../../redux/features/folders/folderSelectors";

import { showToast } from "../../redux/features/toast/toastSlice";

interface CreateFolderModalProps {
  isOpen: boolean;
  parentFolderId?: string;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function CreateFolderModal({
  isOpen,
  parentFolderId,
  onClose,
  onSuccess,
}: CreateFolderModalProps) {
  const dispatch = useAppDispatch();

  const activeFolderId = useAppSelector(selectActiveFolderId);
  const creating = useAppSelector(selectFolderCreating);
  const error = useAppSelector(selectFolderError);

  const [folderName, setFolderName] = useState("");

  /*
   * Use the explicitly selected parent folder when provided.
   * Otherwise fall back to the currently active folder.
   */
  const targetParentId = parentFolderId ?? activeFolderId;

  useEffect(() => {
    if (isOpen) {
      setFolderName("");
      dispatch(clearFolderError());
    }
  }, [isOpen, dispatch]);

  if (!isOpen) {
    return null;
  }

  const handleClose = () => {
    if (creating) {
      return;
    }

    setFolderName("");
    dispatch(clearFolderError());
    onClose();
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const trimmedName = folderName.trim();

    if (!trimmedName || trimmedName.length > 100) {
      return;
    }

    try {
      await dispatch(
        createFolder({
          name: trimmedName,
          parentId: targetParentId,
        }),
      ).unwrap();

      dispatch(
        showToast({
          type: "success",
          message: "Folder created successfully.",
        }),
      );

      setFolderName("");
      onClose();
      onSuccess?.();
    } catch {
      dispatch(
        showToast({
          type: "error",
          message: "Failed to create folder.",
        }),
      );
    }
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Escape") {
      handleClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-folder-title"
      >
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <Folder className="h-4 w-4" />
            </div>

            <div>
              <h3
                id="create-folder-title"
                className="font-serif text-lg font-bold text-slate-900"
              >
                New Folder
              </h3>

              <p className="text-[11px] text-slate-400">
                {targetParentId
                  ? "Create inside the selected folder"
                  : "Create in All Documents"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={creating}
            className="rounded-lg p-1 text-slate-400 transition-colors hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="folder-name"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Folder Name
            </label>

            <input
              id="folder-name"
              type="text"
              value={folderName}
              onChange={(event) => setFolderName(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g., Financial Reports 2026"
              maxLength={100}
              autoFocus
              disabled={creating}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm transition-all focus:border-teal-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:cursor-not-allowed disabled:opacity-60"
            />

            <div className="mt-1 flex justify-between">
              <span className="text-[11px] text-slate-400">
                Maximum 100 characters
              </span>

              <span className="text-[11px] text-slate-400">
                {folderName.length}/100
              </span>
            </div>
          </div>

          {/* ERROR */}
          {error && (
            <div className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-600">
              {error}
            </div>
          )}

          {/* ACTIONS */}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleClose}
              disabled={creating}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={creating || !folderName.trim()}
              className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {creating ? "Creating..." : "Create Directory"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

