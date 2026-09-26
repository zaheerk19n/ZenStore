import { useRef, useState } from "react";
import {
  FileUp,
  Upload,
  X,
  File,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "../../redux/hooks";

import { uploadDocument } from "../../redux/features/documents/documentSlice";

import {
  selectDocumentsUploading,
  selectDocumentError,
} from "../../redux/features/documents/documentSelectors";

import { showToast } from "../../redux/features/toast/toastSlice";

interface UploadDocumentModalProps {
  isOpen: boolean;
  activeFolderId: string | null;
  onClose: () => void;
  onSuccess?: () => void;
}

const UploadDocumentModal = ({
  isOpen,
  activeFolderId,
  onClose,
  onSuccess,
}: UploadDocumentModalProps) => {
  const dispatch = useAppDispatch();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isUploading = useAppSelector(selectDocumentsUploading);
  const error = useAppSelector(selectDocumentError);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);

  if (!isOpen) {
    return null;
  }

  const handleFileSelect = (file: File | undefined) => {
    if (!file) return;

    setSelectedFile(file);
  };

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    handleFileSelect(event.target.files?.[0]);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);

    handleFileSelect(event.dataTransfer.files?.[0]);
  };

  const handleDragOver = (
    event: React.DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => {
    setDragActive(false);
  };

  const handleUpload = async () => {
    if (!selectedFile || isUploading) {
      return;
    }

    try {
      await dispatch(
        uploadDocument({
          file: selectedFile,
          folderId: activeFolderId,
        })
      ).unwrap();

      dispatch(
        showToast({
          type: "success",
          message: "Document uploaded successfully.",
        })
      );

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      onSuccess?.();
      onClose();
    } catch {
      dispatch(
        showToast({
          type: "error",
          message: "Failed to upload document.",
        })
      );
    }
  };

  const handleClose = () => {
    if (isUploading) {
      return;
    }

    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    onClose();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 B";

    const units = ["B", "KB", "MB", "GB"];
    const index = Math.floor(
      Math.log(bytes) / Math.log(1024)
    );

    return `${(bytes / Math.pow(1024, index)).toFixed(
      index === 0 ? 0 : 1
    )} ${units[index]}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Upload Document
            </h2>

            <p className="mt-0.5 text-sm text-slate-500">
              {activeFolderId
                ? "Upload a document to this folder"
                : "Upload a document to your repository"}
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isUploading}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-5 px-6 py-6">
          {/* Upload Area */}
          {!selectedFile ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`
                flex cursor-pointer flex-col items-center justify-center
                rounded-xl border-2 border-dashed px-6 py-10
                transition-colors
                ${
                  dragActive
                    ? "border-teal-500 bg-teal-50"
                    : "border-slate-200 bg-slate-50 hover:border-teal-400 hover:bg-teal-50/50"
                }
              `}
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-100 text-teal-600">
                <FileUp className="h-6 w-6" />
              </div>

              <p className="text-sm font-medium text-slate-700">
                Drop your file here
              </p>

              <p className="mt-1 text-xs text-slate-500">
                or click to browse from your computer
              </p>

              <p className="mt-3 text-xs text-slate-400">
                Maximum file size: 10 MB
              </p>

              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleInputChange}
              />
            </div>
          ) : (
            /* Selected File */
            <div className="rounded-xl border border-teal-100 bg-teal-50/50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-teal-600 shadow-sm">
                  <File className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-700">
                    {selectedFile.name}
                  </p>

                  <p className="mt-0.5 text-xs text-slate-500">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  disabled={isUploading}
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2.5 text-sm text-red-600">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Upload info */}
          {selectedFile && !error && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <CheckCircle2 className="h-4 w-4 text-teal-500" />

              <span>
                Ready to upload
                {activeFolderId
                  ? " to the selected folder."
                  : " to the root repository."}
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <button
            type="button"
            onClick={handleClose}
            disabled={isUploading}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleUpload}
            disabled={!selectedFile || isUploading}
            className="flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Upload className="h-4 w-4" />

            {isUploading ? "Uploading..." : "Upload Document"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploadDocumentModal;
