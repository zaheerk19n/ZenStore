import { useEffect, useState } from "react";
import { X, Pencil } from "lucide-react";

import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { renameDocument } from "../../redux/features/documents/documentSlice";
import {
  selectDocumentRenaming,
  selectDocumentError,
} from "../../redux/features/documents/documentSelectors";

interface RenameDocumentModalProps {
  isOpen: boolean;
  documentId: string | null;
  currentName: string;
  onClose: () => void;
  onSuccess?: () => void;
}

const RenameDocumentModal = ({
  isOpen,
  documentId,
  currentName,
  onClose,
  onSuccess,
}: RenameDocumentModalProps) => {
  const dispatch = useAppDispatch();

  const renaming = useAppSelector(selectDocumentRenaming);
  const error = useAppSelector(selectDocumentError);

  const [name, setName] = useState(currentName);

  useEffect(() => {
    if (isOpen) {
      setName(currentName);
    }
  }, [isOpen, currentName]);

  if (!isOpen || !documentId) {
    return null;
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      return;
    }

    try {
      await dispatch(
        renameDocument({
          documentId,
          request: {
            name: trimmedName,
          },
        }),
      ).unwrap();

      onSuccess?.();
      onClose();
    } catch {
      // Redux stores the error message.
    }
  };

  return (
    <div
      className="
        fixed inset-0 z-50 flex items-center justify-center
        bg-slate-900/40 px-4 backdrop-blur-sm
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="
          w-full max-w-md rounded-2xl border border-slate-200
          bg-white p-6 shadow-xl
        "
      >
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="
                flex h-10 w-10 items-center justify-center
                rounded-xl bg-teal-50
              "
            >
              <Pencil className="h-5 w-5 text-teal-600" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                Rename Document
              </h2>

              <p className="text-sm text-slate-500">
                Enter a new name for this document.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={renaming}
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

        <form onSubmit={handleSubmit}>
          <label
            htmlFor="document-name"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Document name
          </label>

          <input
            id="document-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoFocus
            disabled={renaming}
            className="
              w-full rounded-xl border border-slate-200
              bg-white px-4 py-2.5 text-sm text-slate-800
              outline-none transition
              placeholder:text-slate-400
              focus:border-teal-500 focus:ring-2
              focus:ring-teal-100
              disabled:cursor-not-allowed
              disabled:bg-slate-50
            "
            placeholder="Enter document name"
          />

          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={renaming}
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
              type="submit"
              disabled={renaming || !name.trim()}
              className="
                rounded-xl bg-teal-600 px-4 py-2.5
                text-sm font-medium text-white
                transition-colors hover:bg-teal-700
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {renaming ? "Renaming..." : "Rename"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RenameDocumentModal;
