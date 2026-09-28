import { useEffect, useRef, useState } from "react";
import { FileUp, Loader2, Upload, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import type { AppDispatch } from "../../redux/store";

import {
  replaceDocumentContent,
} from "../../redux/features/documents/documentSlice";

import {
  selectDocumentError,
  selectDocumentReplacing,
} from "../../redux/features/documents/documentSelectors";

interface ReplaceDocumentModalProps {
  documentId: string;
  documentName: string;
  onClose: () => void;
  onSuccess?: () => void;
}

const ReplaceDocumentModal = ({
  documentId,
  documentName,
  onClose,
  onSuccess,
}: ReplaceDocumentModalProps) => {
  const dispatch = useDispatch<AppDispatch>();

  const replacing = useSelector(selectDocumentReplacing);
  const error = useSelector(selectDocumentError);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // -----------------------------------------------------------------------
  // CLEANUP / RESET
  // -----------------------------------------------------------------------

  useEffect(() => {
    setSelectedFile(null);
    setLocalError(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [documentId]);

  // -----------------------------------------------------------------------
  // FILE SELECTION
  // -----------------------------------------------------------------------

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    setLocalError(null);

    if (!file) {
      setSelectedFile(null);
      return;
    }

    // Backend currently supports a 10 MB file limit.
    const maxSize = 10 * 1024 * 1024;

    if (file.size > maxSize) {
      setSelectedFile(null);
      setLocalError("File size must be less than 10 MB.");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    setSelectedFile(file);
  };

  // -----------------------------------------------------------------------
  // REPLACE
  // -----------------------------------------------------------------------

  const handleReplace = async () => {
    if (!selectedFile) {
      setLocalError("Please select a file.");
      return;
    }

    setLocalError(null);

    try {
      await dispatch(
        replaceDocumentContent({
          documentId,
          file: selectedFile,
        }),
      ).unwrap();

      onSuccess?.();
      onClose();
    } catch {
      // Redux stores the error.
    }
  };

  // -----------------------------------------------------------------------
  // FILE SIZE
  // -----------------------------------------------------------------------

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // -----------------------------------------------------------------------
  // RENDER
  // -----------------------------------------------------------------------

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !replacing) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* ---------------------------------------------------------------
            HEADER
        ---------------------------------------------------------------- */}

        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Replace Document
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Upload a new version of this document.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={replacing}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ---------------------------------------------------------------
            CONTENT
        ---------------------------------------------------------------- */}

        <div className="space-y-5 px-6 py-5">
          {/* Current document */}

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Current document
            </p>

            <p
              className="mt-1 truncate text-sm font-medium text-slate-800"
              title={documentName}
            >
              {documentName}
            </p>
          </div>

          {/* Upload area */}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={replacing}
            className="group flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 px-6 py-8 text-center transition hover:border-teal-400 hover:bg-teal-50/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <div className="mb-3 rounded-full bg-teal-50 p-3 text-teal-600 transition group-hover:bg-teal-100">
              <Upload className="h-6 w-6" />
            </div>

            <p className="text-sm font-medium text-slate-700">
              {selectedFile
                ? "Choose a different file"
                : "Select replacement file"}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Maximum file size: 10 MB
            </p>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileChange}
            disabled={replacing}
          />

          {/* Selected file */}

          {selectedFile && (
            <div className="flex items-center gap-3 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-teal-600 shadow-sm">
                <FileUp className="h-5 w-5" />
              </div>

              <div className="min-w-0 flex-1">
                <p
                  className="truncate text-sm font-medium text-slate-800"
                  title={selectedFile.name}
                >
                  {selectedFile.name}
                </p>

                <p className="text-xs text-slate-500">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>

              {!replacing && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);

                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-600"
                  aria-label="Remove selected file"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          )}

          {/* Warning */}

          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="text-xs leading-5 text-amber-700">
              Replacing the file will preserve the current file as a
              document version. You can restore previous versions later.
            </p>
          </div>

          {/* Errors */}

          {(localError || error) && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
              <p className="text-sm text-red-600">
                {localError ?? error}
              </p>
            </div>
          )}
        </div>

        {/* ---------------------------------------------------------------
            FOOTER
        ---------------------------------------------------------------- */}

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={replacing}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleReplace}
            disabled={!selectedFile || replacing}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {replacing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Replacing...
              </>
            ) : (
              <>
                <FileUp className="h-4 w-4" />
                Replace File
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReplaceDocumentModal;