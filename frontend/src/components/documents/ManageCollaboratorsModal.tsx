import { useEffect } from "react";
import {
  Loader2,
  UserRound,
  X,
  Trash2,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "../../redux/hooks";

import { showToast } from "../../redux/features/toast/toastSlice";

import {
  clearDocumentSharingError,
  fetchDocumentShares,
  revokeDocumentShare,
  updateDocumentShare,
} from "../../redux/features/documentSharing/documentSharingSlice";

import {
  selectDocumentShares,
  selectDocumentSharingError,
  selectDocumentSharingLoading,
  selectDocumentSharingRevoking,
  selectDocumentSharingUpdating,
} from "../../redux/features/documentSharing/documentSharingSelectors";

import type {
  DocumentShare,
  ShareableDocumentRole,
} from "../../redux/features/documentSharing/documentSharingTypes";

import type { Document } from "../../redux/features/documents/documentTypes";

interface ManageCollaboratorsModalProps {
  document: Document | null;
  onClose: () => void;
}

const ManageCollaboratorsModal = ({
  document,
  onClose,
}: ManageCollaboratorsModalProps) => {
  const dispatch = useAppDispatch();

  const shares = useAppSelector(selectDocumentShares);
  const loading = useAppSelector(
    selectDocumentSharingLoading,
  );
  const updating = useAppSelector(
    selectDocumentSharingUpdating,
  );
  const revoking = useAppSelector(
    selectDocumentSharingRevoking,
  );
  const error = useAppSelector(
    selectDocumentSharingError,
  );

  useEffect(() => {
    if (document) {
      dispatch(clearDocumentSharingError());
      dispatch(fetchDocumentShares(document.id));
    }
  }, [dispatch, document]);

  if (!document) {
    return null;
  }

  const handleRoleChange = async (
    share: DocumentShare,
    role: ShareableDocumentRole,
  ) => {
    if (share.role === role) {
      return;
    }

    const result = await dispatch(
      updateDocumentShare({
        documentId: document.id,
        userId: share.userId,
        request: {
          role,
        },
      }),
    );

    if (updateDocumentShare.fulfilled.match(result)) {
      dispatch(
        showToast({
          type: "success",
          message: `Access updated for ${
            share.name || share.email
          }.`,
        }),
      );
    }
  };

  const handleRemove = async (
    share: DocumentShare,
  ) => {
    const confirmed = window.confirm(
      `Remove ${
        share.name || share.email
      }'s access to this document?`,
    );

    if (!confirmed) {
      return;
    }

    const result = await dispatch(
      revokeDocumentShare({
        documentId: document.id,
        userId: share.userId,
      }),
    );

    if (revokeDocumentShare.fulfilled.match(result)) {
      dispatch(
        showToast({
          type: "success",
          message: `Access removed for ${
            share.name || share.email
          }.`,
        }),
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 backdrop-blur-sm">
      <div className="flex max-h-[80vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-slate-900">
              Manage Collaborators
            </h2>

            <p className="mt-1 truncate text-sm text-slate-500">
              {document.name}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={updating || revoking}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-12 text-slate-500">
              <Loader2
                size={24}
                className="mr-2 animate-spin"
              />
              Loading collaborators...
            </div>
          ) : shares.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                <UserRound
                  size={22}
                  className="text-slate-400"
                />
              </div>

              <p className="text-sm font-medium text-slate-700">
                No collaborators yet
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Share this document to collaborate
                with others.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {shares.map((share) => (
                <div
                  key={share.userId}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-slate-300"
                >
                  {/* Avatar */}
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-50 text-sm font-semibold text-teal-700">
                    {getInitials(
                      share.name || share.email,
                    )}
                  </div>

                  {/* User */}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {share.name || "Unnamed user"}
                    </p>

                    <p className="truncate text-xs text-slate-500">
                      {share.email}
                    </p>
                  </div>

                  {/* Role */}
                  <select
                    value={share.role}
                    disabled={
                      updating || revoking
                    }
                    onChange={(event) =>
                      handleRoleChange(
                        share,
                        event.target
                          .value as ShareableDocumentRole,
                      )
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 disabled:cursor-not-allowed disabled:bg-slate-50"
                  >
                    <option value="VIEWER">
                      Viewer
                    </option>

                    <option value="EDITOR">
                      Editor
                    </option>
                  </select>

                  {/* Remove */}
                  <button
                    type="button"
                    onClick={() =>
                      handleRemove(share)
                    }
                    disabled={
                      updating || revoking
                    }
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                    title="Remove access"
                    aria-label={`Remove ${share.email}`}
                  >
                    {revoking ? (
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />
                    ) : (
                      <Trash2 size={17} />
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={updating || revoking}
            className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/);

  if (parts.length === 1) {
    return parts[0]
      .slice(0, 2)
      .toUpperCase();
  }

  return (
    parts[0][0] +
    parts[parts.length - 1][0]
  ).toUpperCase();
};

export default ManageCollaboratorsModal;