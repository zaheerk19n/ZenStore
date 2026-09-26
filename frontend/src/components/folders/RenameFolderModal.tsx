import { useEffect, useState } from "react";
import {
  Check,
  Folder,
  Loader2,
  Pencil,
  X,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "../../redux/hooks";

import { renameFolder } from "../../redux/features/folders/folderSlice";

import { selectFolderUpdating } from "../../redux/features/folders/folderSelectors";

import { showToast } from "../../redux/features/toast/toastSlice";

interface RenameFolderModalProps {
  isOpen: boolean;
  folderId: string;
  currentName: string;
  onClose: () => void;
  onSuccess?: () => void;
}

const RenameFolderModal = ({
  isOpen,
  folderId,
  currentName,
  onClose,
  onSuccess,
}: RenameFolderModalProps) => {
  const dispatch = useAppDispatch();

  const updating = useAppSelector(selectFolderUpdating);

  const [name, setName] = useState("");

  useEffect(() => {
    if (isOpen) {
      setName(currentName);
    }
  }, [isOpen, currentName]);

  if (!isOpen) {
    return null;
  }

  const trimmedName = name.trim();

  const handleRename = async () => {
    if (!trimmedName || updating) {
      return;
    }

    try {
      await dispatch(
        renameFolder({
          folderId,
          data: {
            name: trimmedName,
          },
        })
      ).unwrap();

      dispatch(
        showToast({
          type: "success",
          message: "Folder renamed successfully.",
        })
      );

      onSuccess?.();
      onClose();
    } catch {
      dispatch(
        showToast({
          type: "error",
          message: "Failed to rename folder.",
        })
      );
    }
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleRename();
    }

    if (event.key === "Escape") {
      onClose();
    }
  };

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
        if (event.target === event.currentTarget) {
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
              <Pencil className="h-5 w-5" />
            </div>

            <div>
              <h2 className="text-base font-semibold text-slate-800">
                Rename Folder
              </h2>

              <p className="text-xs text-slate-400">
                Update the folder name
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
              mb-5
              flex
              items-center
              gap-3
              rounded-lg
              bg-slate-50
              px-4
              py-3
            "
          >
            <Folder className="h-5 w-5 shrink-0 text-teal-500" />

            <div className="min-w-0">
              <p className="text-xs text-slate-400">
                Current folder
              </p>

              <p className="truncate text-sm font-medium text-slate-700">
                {currentName}
              </p>
            </div>
          </div>

          <label
            htmlFor="folder-name"
            className="
              mb-2
              block
              text-sm
              font-medium
              text-slate-700
            "
          >
            Folder name
          </label>

          <input
            id="folder-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter folder name"
            autoFocus
            disabled={updating}
            maxLength={100}
            className="
              w-full
              rounded-lg
              border
              border-slate-200
              bg-white
              px-4
              py-2.5
              text-sm
              text-slate-700
              outline-none
              transition
              placeholder:text-slate-400
              focus:border-teal-400
              focus:ring-2
              focus:ring-teal-500/20
              disabled:cursor-not-allowed
              disabled:bg-slate-50
            "
          />

          <div className="mt-2 flex items-center justify-between">
            <p className="text-xs text-slate-400">
              Choose a clear and recognizable name.
            </p>

            <span className="text-xs text-slate-400">
              {name.length}/100
            </span>
          </div>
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
            onClick={handleRename}
            disabled={!trimmedName || updating}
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
                Renaming...
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                Rename Folder
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RenameFolderModal;
