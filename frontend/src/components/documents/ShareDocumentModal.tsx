import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Loader2, X } from "lucide-react";

import { useAppDispatch, useAppSelector } from "../../redux/hooks";

import { showToast } from "../../redux/features/toast/toastSlice";

import {
  clearDocumentSharingError,
  shareDocument,
} from "../../redux/features/documentSharing/documentSharingSlice";

import {
  selectDocumentSharingError,
  selectDocumentSharingSharing,
} from "../../redux/features/documentSharing/documentSharingSelectors";

import type { Document } from "../../redux/features/documents/documentTypes";
import type { ShareableDocumentRole } from "../../redux/features/documentSharing/documentSharingTypes";

interface ShareDocumentModalProps {
  document: Document | null;
  onClose: () => void;
  onSuccess?: () => void;
}

const ShareDocumentModal = ({
  document,
  onClose,
  onSuccess,
}: ShareDocumentModalProps) => {
  const dispatch = useAppDispatch();

  const sharing = useAppSelector(selectDocumentSharingSharing);
  const error = useAppSelector(selectDocumentSharingError);

  const [email, setEmail] = useState("");
  const [role, setRole] =
    useState<ShareableDocumentRole>("VIEWER");

  const [validationError, setValidationError] =
    useState<string | null>(null);

  useEffect(() => {
    if (document) {
      dispatch(clearDocumentSharingError());

      setEmail("");
      setRole("VIEWER");
      setValidationError(null);
    }
  }, [dispatch, document]);

  if (!document) {
    return null;
  }

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setValidationError("Email address is required.");
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        trimmedEmail,
      )
    ) {
      setValidationError("Enter a valid email address.");
      return;
    }

    setValidationError(null);

    const result = await dispatch(
      shareDocument({
        documentId: document.id,
        request: {
          email: trimmedEmail,
          role,
        },
      }),
    );

    if (shareDocument.fulfilled.match(result)) {
      dispatch(
        showToast({
          type: "success",
          message: "Document shared successfully.",
        }),
      );

      onSuccess?.();
      onClose();
    }
  };

  const displayedError =
    validationError ?? error;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Share Document
            </h2>

            <p className="mt-1 max-w-xs truncate text-sm text-slate-500">
              {document.name}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={sharing}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 p-6"
        >
          {/* Email */}
          <div>
            <label
              htmlFor="share-email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email address
            </label>

            <input
              id="share-email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setValidationError(null);
              }}
              placeholder="user@example.com"
              disabled={sharing}
              autoFocus
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 disabled:bg-slate-50"
            />
          </div>

          {/* Permission */}
          <div>
            <label
              htmlFor="share-role"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Permission
            </label>

            <select
              id="share-role"
              value={role}
              onChange={(event) =>
                setRole(
                  event.target
                    .value as ShareableDocumentRole,
                )
              }
              disabled={sharing}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 disabled:bg-slate-50"
            >
              <option value="VIEWER">
                Viewer
              </option>

              <option value="EDITOR">
                Editor
              </option>
            </select>

            <p className="mt-2 text-xs text-slate-500">
              {role === "VIEWER"
                ? "Can view and download the document."
                : "Can view and edit the document."}
            </p>
          </div>

          {/* Error */}
          {displayedError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {displayedError}
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={sharing}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={sharing}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {sharing && (
                <Loader2
                  size={16}
                  className="animate-spin"
                />
              )}

              {sharing
                ? "Sharing..."
                : "Share"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ShareDocumentModal;