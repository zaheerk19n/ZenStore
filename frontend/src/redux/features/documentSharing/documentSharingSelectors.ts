import type { RootState } from "../../store";

// -------------------------------------------------------------------------
// ROOT
// -------------------------------------------------------------------------

export const selectDocumentSharingState = (
  state: RootState,
) => state.documentSharing;

// -------------------------------------------------------------------------
// SHARES
// -------------------------------------------------------------------------

export const selectDocumentShares = (
  state: RootState,
) => state.documentSharing.shares;

export const selectDocumentSharingLoading = (
  state: RootState,
) => state.documentSharing.loading;

export const selectDocumentSharingSharing = (
  state: RootState,
) => state.documentSharing.sharing;

export const selectDocumentSharingUpdating = (
  state: RootState,
) => state.documentSharing.updating;

export const selectDocumentSharingRevoking = (
  state: RootState,
) => state.documentSharing.revoking;

// -------------------------------------------------------------------------
// SHARED WITH ME
// -------------------------------------------------------------------------

export const selectSharedDocuments = (
  state: RootState,
) => state.documentSharing.sharedDocuments;

export const selectSharedDocumentsLoading = (
  state: RootState,
) => state.documentSharing.sharedDocumentsLoading;

export const selectSharedDocumentsPage = (
  state: RootState,
) => state.documentSharing.sharedDocumentsPage;

export const selectSharedDocumentsSize = (
  state: RootState,
) => state.documentSharing.sharedDocumentsSize;

export const selectSharedDocumentsTotalElements = (
  state: RootState,
) => state.documentSharing.sharedDocumentsTotalElements;

export const selectSharedDocumentsTotalPages = (
  state: RootState,
) => state.documentSharing.sharedDocumentsTotalPages;

// -------------------------------------------------------------------------
// ERROR
// -------------------------------------------------------------------------

export const selectDocumentSharingError = (
  state: RootState,
) => state.documentSharing.error;