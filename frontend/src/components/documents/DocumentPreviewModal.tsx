import { useEffect, useState } from "react";
import { AlertCircle, Download, FileText, Loader2, X } from "lucide-react";

import { getDocumentContentApi } from "../../redux/features/documents/documentApi";

import type { Document } from "../../redux/features/documents/documentTypes";

interface DocumentPreviewModalProps {
  document: Document | null;
  onClose: () => void;
}

type PreviewType = "pdf" | "image" | "text" | "video" | "unsupported";

const DocumentPreviewModal = ({
  document,
  onClose,
}: DocumentPreviewModalProps) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [textContent, setTextContent] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!document) {
      return;
    }

    let objectUrl: string | null = null;
    let cancelled = false;

    const loadPreview = async () => {
      setLoading(true);
      setError(null);
      setPreviewUrl(null);
      setTextContent(null);

      try {
        const type = getPreviewType(document.mimeType);

        if (type === "unsupported") {
          setLoading(false);
          return;
        }

        const blob = await getDocumentContentApi(document.id);

        if (cancelled) {
          return;
        }

        if (type === "text") {
          const text = await blob.text();

          if (!cancelled) {
            setTextContent(text);
          }

          return;
        }

        objectUrl = URL.createObjectURL(blob);

        if (!cancelled) {
          setPreviewUrl(objectUrl);
        }
      } catch (err: any) {
        if (cancelled) {
          return;
        }

        setError(
          err.response?.data?.message ?? "Unable to preview this document.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadPreview();

    return () => {
      cancelled = true;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [document]);

  if (!document) {
    return null;
  }

  const previewType = getPreviewType(document.mimeType);

  const handleDownload = async () => {
    try {
      const blob = await getDocumentContentApi(document.id, true);

      const url = URL.createObjectURL(blob);

      const anchor = window.document.createElement("a");

      anchor.href = url;
      anchor.download = document.name;

      window.document.body.appendChild(anchor);

      anchor.click();

      anchor.remove();

      URL.revokeObjectURL(url);
    } catch {
      setError("Failed to download the document.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* ============================================================
            HEADER
        ============================================================ */}

        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                <FileText size={18} className="text-slate-500" />
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold text-slate-900">
                  {document.name}
                </h2>

                <p className="mt-0.5 text-xs text-slate-500">
                  {document.mimeType}
                  {" • "}
                  {formatBytes(document.sizeBytes)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Download size={16} />
              Download
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              aria-label="Close preview"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* ============================================================
            PREVIEW CONTENT
        ============================================================ */}

        <div className="min-h-0 flex-1 overflow-auto bg-slate-100">
          {/* Loading */}

          {loading && (
            <div className="flex h-full items-center justify-center">
              <div className="flex items-center gap-3 text-sm text-slate-500">
                <Loader2 size={22} className="animate-spin" />
                Loading preview...
              </div>
            </div>
          )}

          {/* Error */}

          {!loading && error && (
            <div className="flex h-full items-center justify-center px-6">
              <div className="max-w-md text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
                  <AlertCircle size={24} className="text-red-500" />
                </div>

                <h3 className="text-sm font-semibold text-slate-900">
                  Preview unavailable
                </h3>

                <p className="mt-2 text-sm text-slate-500">{error}</p>

                <button
                  type="button"
                  onClick={handleDownload}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-700"
                >
                  <Download size={16} />
                  Download File
                </button>
              </div>
            </div>
          )}

          {/* Unsupported */}

          {!loading && !error && previewType === "unsupported" && (
            <div className="flex h-full items-center justify-center px-6">
              <div className="max-w-md text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
                  <FileText size={28} className="text-slate-400" />
                </div>

                <h3 className="text-base font-semibold text-slate-900">
                  Preview not supported
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  This file type cannot be displayed directly in ZenStore.
                </p>

                <button
                  type="button"
                  onClick={handleDownload}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-teal-700"
                >
                  <Download size={16} />
                  Download File
                </button>
              </div>
            </div>
          )}

          {/* PDF */}

          {!loading && !error && previewType === "pdf" && previewUrl && (
            <iframe
              src={previewUrl}
              title={`Preview of ${document.name}`}
              className="h-full w-full border-0"
            />
          )}

          {/* IMAGE */}

          {!loading && !error && previewType === "image" && previewUrl && (
            <div className="flex min-h-full items-center justify-center p-6">
              <img
                src={previewUrl}
                alt={document.name}
                className="max-h-full max-w-full rounded-lg object-contain shadow-sm"
              />
            </div>
          )}

          {/* VIDEO */}

          {!loading && !error && previewType === "video" && previewUrl && (
            <div className="flex min-h-full items-center justify-center p-6">
              <video
                src={previewUrl}
                controls
                className="max-h-full max-w-full rounded-lg shadow-sm"
              >
                Your browser does not support video playback.
              </video>
            </div>
          )}

          {/* TEXT */}

          {!loading &&
            !error &&
            previewType === "text" &&
            textContent !== null && (
              <div className="mx-auto min-h-full max-w-5xl p-6">
                <pre className="min-h-full overflow-auto whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-white p-6 font-mono text-sm leading-6 text-slate-800 shadow-sm">
                  {textContent}
                </pre>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------------------
// PREVIEW TYPE
// -------------------------------------------------------------------------

const getPreviewType = (mimeType: string): PreviewType => {
  const mime = mimeType.toLowerCase();

  if (mime === "application/pdf") {
    return "pdf";
  }

  if (
    mime === "image/png" ||
    mime === "image/jpeg" ||
    mime === "image/jpg" ||
    mime === "image/webp"
  ) {
    return "image";
  }

  if (
    mime.startsWith("text/") ||
    mime === "application/json" ||
    mime === "application/xml" ||
    mime === "application/javascript"
  ) {
    return "text";
  }

  if (mime.startsWith("video/")) {
    return "video";
  }

  return "unsupported";
};

// -------------------------------------------------------------------------
// FORMAT FILE SIZE
// -------------------------------------------------------------------------

const formatBytes = (bytes: number): string => {
  if (bytes === 0) {
    return "0 Bytes";
  }

  const units = ["Bytes", "KB", "MB", "GB", "TB"];

  const index = Math.floor(Math.log(bytes) / Math.log(1024));

  return `${(bytes / Math.pow(1024, index)).toFixed(index === 0 ? 0 : 1)} ${
    units[index] ?? "Bytes"
  }`;
};

export default DocumentPreviewModal;
