import type { RootState } from "../../store";

export const selectDocumentState = (
  state: RootState
) => state.documents;

export const selectDocuments = (
  state: RootState
) => state.documents.documents;

export const selectDocumentsLoading = (
  state: RootState
) => state.documents.loading;

export const selectDocumentsUploading = (
  state: RootState
) => state.documents.uploading;

export const selectDocumentRenaming = (
  state: RootState
) => state.documents.renaming;

export const selectDocumentError = (
  state: RootState
) => state.documents.error;
