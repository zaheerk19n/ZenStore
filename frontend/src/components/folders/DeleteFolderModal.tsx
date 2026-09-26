import { useEffect } from "react";
import { AlertTriangle, X, Trash2 } from "lucide-react";

import { useAppDispatch, useAppSelector } from "../../redux/hooks";

import {
  deleteFolder,
  clearFolderError,
} from "../../redux/features/folders/folderSlice";

import {
  selectFolderDeleting,
  selectFolderError,
} from "../../redux/features/folders/folderSelectors";

import { showToast } from "../../redux/features/toast/toastSlice";

interface DeleteFolderModalProps {
  isOpen: boolean;
  folderId: string;
  folderName: string;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function DeleteFolderModal({
  isOpen,
  folderId,
  folderName,
  onClose,
  onSuccess,
}: DeleteFolderModalProps) {
  const dispatch = useAppDispatch();

  const deleting = useAppSelector(selectFolderDeleting);
  const error = useAppSelector(selectFolderError);

  useEffect(() => {
    if (isOpen) {
      dispatch(clearFolderError());
    }
  }, [isOpen, dispatch]);

  if (!isOpen) {
    return null;
  }

  const handleClose = () => {
    if (deleting) {
      return;
    }

    dispatch(clearFolderError());
    onClose();
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteFolder(folderId)).unwrap();

      dispatch(
        showToast({
          type: "success",
          message: "Folder deleted successfully.",
        })
      );

      onClose();
      onSuccess?.();
    } catch {
      dispatch(
        showToast({
          type: "error",
          message: "Failed to delete folder.",
        })
      );
    }
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>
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
      onKeyDown={handleKeyDown}
      tabIndex={-1}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-folder-title"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600">
              <Trash2 className="h-4 w-4" />
            </div>

            <div>
              <h3
                id="delete-folder-title"
                className="font-serif text-lg font-bold text-slate-900"
              >
                Delete Folder
              </h3>

              <p className="text-[11px] text-slate-400">
                This action cannot be undone
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={deleting}
            className="rounded-lg p-1 text-slate-400 transition-colors hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div className="flex gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

            <div>
              <p className="text-sm font-semibold text-slate-800">
                Delete "{folderName}"?
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-600">
                This will permanently delete the folder and any contents handled
                by the backend deletion policy.
              </p>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-600">
              {error}
            </div>
          )}
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={handleClose}
            disabled={deleting}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
            {deleting ? "Deleting..." : "Delete Folder"}
          </button>
        </div>
      </div>
    </div>
  );
}
