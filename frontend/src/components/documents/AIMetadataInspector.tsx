import { useEffect, useMemo, useState } from "react";
import {
  Bot,
  Calendar,
  CheckCircle2,
  FileText,
  HardDrive,
  Loader2,
  RefreshCw,
  Tag,
  X,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "../../redux/hooks";

import { showToast } from "../../redux/features/toast/toastSlice";

import {
  reprocessDocument,
} from "../../redux/features/documents/documentSlice";

import {
  selectDocumentReprocessing,
} from "../../redux/features/documents/documentSelectors";

import type { Document } from "../../redux/features/documents/documentTypes";

interface AIMetadataInspectorProps {
  document: Document | null;
  onClose: () => void;
  onSuccess?: () => void;
}

interface KeywordItem {
  keyword: string;
  score: number | null;
}

const AIMetadataInspector = ({
  document,
  onClose,
  onSuccess,
}: AIMetadataInspectorProps) => {
  const dispatch = useAppDispatch();

  const reprocessing = useAppSelector(
    selectDocumentReprocessing,
  );

  const [localError, setLocalError] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (document) {
      setLocalError(null);
    }
  }, [document]);

  const keywords = useMemo<KeywordItem[]>(() => {
    if (!document?.keywords) {
      return [];
    }

    return document.keywords
      .map((item: any): KeywordItem | null => {
        if (typeof item === "string") {
          return {
            keyword: item,
            score: null,
          };
        }

        if (item && typeof item === "object") {
          const keyword =
            item.keyword ??
            item.name ??
            item.term ??
            item.text;

          if (!keyword) {
            return null;
          }

          const rawScore =
            item.score ??
            item.confidence ??
            item.confidenceScore;

          const score =
            typeof rawScore === "number"
              ? normalizeScore(rawScore)
              : null;

          return {
            keyword: String(keyword),
            score,
          };
        }

        return null;
      })
      .filter(
        (item): item is KeywordItem =>
          item !== null,
      );
  }, [document]);

  if (!document) {
    return null;
  }

  const handleReprocess = async () => {
    setLocalError(null);

    const result = await dispatch(
      reprocessDocument(document.id),
    );

    if (reprocessDocument.fulfilled.match(result)) {
      dispatch(
        showToast({
          type: "success",
          message:
            "AI processing started successfully.",
        }),
      );

      onSuccess?.();
    } else {
      const message =
        result.payload ??
        "Failed to start AI processing.";

      setLocalError(message);

      dispatch(
        showToast({
          type: "error",
          message,
        }),
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50">
              <Bot
                size={20}
                className="text-teal-600"
              />
            </div>

            <div className="min-w-0">
              <h2 className="text-base font-semibold text-slate-900">
                AI Metadata
              </h2>

              <p className="truncate text-xs text-slate-500">
                {document.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={reprocessing}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close AI metadata inspector"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {/* Processing status */}
          <div className="border-b border-slate-100 px-5 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    document.status === "READY"
                      ? "bg-emerald-500"
                      : document.status === "PROCESSING"
                        ? "animate-pulse bg-amber-500"
                        : "bg-red-500"
                  }`}
                />

                <span className="text-sm font-medium text-slate-700">
                  {formatStatus(document.status)}
                </span>
              </div>

              {document.status === "READY" && (
                <CheckCircle2
                  size={17}
                  className="text-emerald-500"
                />
              )}
            </div>
          </div>

          {/* Metadata */}
          <section className="border-b border-slate-100 px-5 py-5">
            <div className="mb-4 flex items-center gap-2">
              <FileText
                size={17}
                className="text-slate-500"
              />

              <h3 className="text-sm font-semibold text-slate-900">
                Document Information
              </h3>
            </div>

            <div className="space-y-3">
              <MetadataRow
                icon={<FileText size={15} />}
                label="File name"
                value={document.name}
              />

              <MetadataRow
                icon={<FileText size={15} />}
                label="MIME type"
                value={document.mimeType}
              />

              <MetadataRow
                icon={<HardDrive size={15} />}
                label="Size"
                value={formatBytes(document.sizeBytes)}
              />

              <MetadataRow
                icon={<Tag size={15} />}
                label="Category"
                value={document.category ?? "Uncategorized"}
              />

              <MetadataRow
                icon={<Calendar size={15} />}
                label="Uploaded"
                value={formatDate(document.createdAt)}
              />

              <MetadataRow
                icon={<Calendar size={15} />}
                label="Last updated"
                value={formatDate(document.updatedAt)}
              />
            </div>
          </section>

          {/* AI Keywords */}
          <section className="border-b border-slate-100 px-5 py-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot
                  size={17}
                  className="text-teal-600"
                />

                <h3 className="text-sm font-semibold text-slate-900">
                  AI Keywords
                </h3>
              </div>

              {keywords.length > 0 && (
                <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-500">
                  {keywords.length}{" "}
                  {keywords.length === 1
                    ? "keyword"
                    : "keywords"}
                </span>
              )}
            </div>

            {keywords.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center">
                <Bot
                  size={22}
                  className="mx-auto text-slate-400"
                />

                <p className="mt-2 text-sm font-medium text-slate-700">
                  No AI keywords yet
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Run AI processing to extract keywords
                  from this document.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {keywords.map((item, index) => (
                  <div
                    key={`${item.keyword}-${index}`}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {item.keyword}
                      </p>
                    </div>

                    {item.score !== null ? (
                      <div className="flex shrink-0 items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-teal-500"
                            style={{
                              width: `${item.score}%`,
                            }}
                          />
                        </div>

                        <span className="w-10 text-right text-xs font-semibold text-slate-600">
                          {item.score}%
                        </span>
                      </div>
                    ) : (
                      <span className="rounded-full bg-white px-2 py-1 text-[11px] font-medium text-slate-400">
                        AI tag
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Cloudinary / storage info */}
          <section className="px-5 py-5">
            <div className="mb-4 flex items-center gap-2">
              <HardDrive
                size={17}
                className="text-slate-500"
              />

              <h3 className="text-sm font-semibold text-slate-900">
                Storage
              </h3>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white">
                  <HardDrive
                    size={17}
                    className="text-slate-500"
                  />
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Storage provider
                  </p>

                  <p className="mt-1 text-sm font-medium text-slate-800">
                    Cloudinary
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Managed securely by ZenStore.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Error */}
          {localError && (
            <div className="mx-5 mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {localError}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-slate-200 bg-white px-5 py-4">
          <button
            type="button"
            onClick={handleReprocess}
            disabled={reprocessing}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {reprocessing ? (
              <Loader2
                size={17}
                className="animate-spin"
              />
            ) : (
              <RefreshCw size={17} />
            )}

            {reprocessing
              ? "Starting AI Processing..."
              : "Reprocess with AI"}
          </button>

          <p className="mt-2 text-center text-[11px] text-slate-400">
            Reprocessing updates keywords and document
            metadata asynchronously.
          </p>
        </div>
      </div>
    </div>
  );
};

interface MetadataRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

const MetadataRow = ({
  icon,
  label,
  value,
}: MetadataRowProps) => {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 shrink-0 text-slate-400">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs text-slate-400">
          {label}
        </p>

        <p
          className="mt-0.5 break-words text-sm font-medium text-slate-700"
          title={value}
        >
          {value}
        </p>
      </div>
    </div>
  );
};

const normalizeScore = (
  score: number,
): number => {
  const normalized =
    score <= 1 ? score * 100 : score;

  return Math.min(
    100,
    Math.max(
      0,
      Math.round(normalized),
    ),
  );
};

const formatBytes = (
  bytes: number,
): string => {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 Bytes";
  }

  const units = [
    "Bytes",
    "KB",
    "MB",
    "GB",
    "TB",
  ];

  const index = Math.min(
    Math.floor(
      Math.log(bytes) / Math.log(1024),
    ),
    units.length - 1,
  );

  return `${(
    bytes / Math.pow(1024, index)
  ).toFixed(index === 0 ? 0 : 1)} ${
    units[index]
  }`;
};

const formatDate = (
  value: string | null | undefined,
): string => {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const formatStatus = (
  status: string,
): string => {
  switch (status) {
    case "READY":
      return "Ready";

    case "PROCESSING":
      return "AI Processing";

    case "FAILED":
      return "Processing Failed";

    default:
      return status;
  }
};

export default AIMetadataInspector;