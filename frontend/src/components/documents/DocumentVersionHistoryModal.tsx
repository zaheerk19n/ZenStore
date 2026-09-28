import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Download,
  FileClock,
  History,
  Loader2,
  RotateCcw,
  X,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import type { AppDispatch } from "../../redux/store";

import {
  downloadDocumentVersion,
  fetchDocumentVersions,
  restoreDocumentVersion,
} from "../../redux/features/documentVersions/documentVersionSlice";

import {
  selectDocumentVersionDownloading,
  selectDocumentVersionError,
  selectDocumentVersions,
  selectDocumentVersionsLoading,
  selectDocumentVersionRestoring,
} from "../../redux/features/documentVersions/documentVersionSelectors";

interface DocumentVersionHistoryModalProps {
  documentId: string;
  documentName: string;
  onClose: () => void;
  onSuccess?: () => void | Promise<void>;
}

const DocumentVersionHistoryModal = ({
  documentId,
  documentName,
  onClose,
  onSuccess,
}: DocumentVersionHistoryModalProps) => {
  const dispatch = useDispatch<AppDispatch>();

  const versions = useSelector(selectDocumentVersions);
  const loading = useSelector(selectDocumentVersionsLoading);
  const restoring = useSelector(selectDocumentVersionRestoring);
  const downloading = useSelector(selectDocumentVersionDownloading);
  const error = useSelector(selectDocumentVersionError);

  const [restoringVersionId, setRestoringVersionId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    dispatch(fetchDocumentVersions(documentId));
  }, [dispatch, documentId]);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    if (bytes < 1024 * 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }

    return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  };

  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(date));
  };

  const handleDownload = async (
    versionId: string,
    versionNo: number,
  ) => {
    try {
      const result = await dispatch(
        downloadDocumentVersion({
          documentId,
          versionId,
        }),
      ).unwrap();

      const url = window.URL.createObjectURL(result.blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `${documentName} - Version ${versionNo}`;
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      // Redux stores the error.
    }
  };

  const handleRestore = async (
    versionId: string,
    versionNo: number,
  ) => {
    const confirmed = window.confirm(
      `Restore Version ${versionNo}?\n\nThe current document will be preserved as a new version.`,
    );

    if (!confirmed) {
      return;
    }

    setRestoringVersionId(versionId);

    try {
      await dispatch(
        restoreDocumentVersion({
          documentId,
          versionId,
        }),
      ).unwrap();

      // Refresh version history.
      await dispatch(fetchDocumentVersions(documentId));

      // Refresh the parent document list/details.
      await onSuccess?.();
    } catch {
      // Redux stores the error.
    } finally {
      setRestoringVersionId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !restoring) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
              <History className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-slate-900">
                Version History
              </h2>

              <p
                className="mt-1 truncate text-sm text-slate-500"
                title={documentName}
              >
                {documentName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={restoring}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close version history"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* CONTENT */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          {/* ERROR */}
          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* LOADING */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-16">
              <Loader2 className="h-7 w-7 animate-spin text-teal-600" />

              <p className="mt-3 text-sm text-slate-500">
                Loading version history...
              </p>
            </div>
          )}

          {/* EMPTY */}
          {!loading && versions.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <FileClock className="h-7 w-7" />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-slate-800">
                No previous versions
              </h3>

              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Previous versions will appear here after you replace the
                document content.
              </p>
            </div>
          )}

          {/* VERSION LIST */}
          {!loading && versions.length > 0 && (
            <div className="space-y-3">
              {versions.map((version) => {
                const isRestoring =
                  restoring && restoringVersionId === version.id;

                return (
                  <div
                    key={version.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm"
                  >
                    <div className="flex items-start gap-4">
                      {/* VERSION ICON */}
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                        <Clock3 className="h-5 w-5" />
                      </div>

                      {/* VERSION DETAILS */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold text-slate-800">
                            Version {version.versionNo}
                          </h3>

                          {version.versionNo ===
                            versions[0]?.versionNo && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700">
                              <CheckCircle2 className="h-3 w-3" />
                              Latest
                            </span>
                          )}
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                          <span>
                            {formatFileSize(version.sizeBytes)}
                          </span>

                          <span className="text-slate-300">
                            •
                          </span>

                          <span>
                            {formatDate(version.createdAt)}
                          </span>
                        </div>
                      </div>

                      {/* ACTIONS */}
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleDownload(
                              version.id,
                              version.versionNo,
                            )
                          }
                          disabled={downloading || restoring}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                          title="Download this version"
                        >
                          {downloading ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Download className="h-3.5 w-3.5" />
                          )}

                          <span>Download</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleRestore(
                              version.id,
                              version.versionNo,
                            )
                          }
                          disabled={restoring || downloading}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                          title="Restore this version"
                        >
                          {isRestoring ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <RotateCcw className="h-3.5 w-3.5" />
                          )}

                          <span>
                            {isRestoring
                              ? "Restoring..."
                              : "Restore"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-3">
          <p className="text-xs text-slate-400">
            {versions.length}{" "}
            {versions.length === 1 ? "version" : "versions"} available
          </p>

          <button
            type="button"
            onClick={onClose}
            disabled={restoring}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default DocumentVersionHistoryModal;