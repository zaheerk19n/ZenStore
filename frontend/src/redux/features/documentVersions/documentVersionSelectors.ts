import type { RootState } from "../../store";

export const selectDocumentVersionState = (state: RootState) =>
  state.documentVersions;

export const selectDocumentVersions = (state: RootState) =>
  state.documentVersions.versions;

export const selectDocumentVersionsLoading = (state: RootState) =>
  state.documentVersions.loading;

export const selectDocumentVersionRestoring = (state: RootState) =>
  state.documentVersions.restoring;

export const selectDocumentVersionDownloading = (state: RootState) =>
  state.documentVersions.downloading;

export const selectDocumentVersionError = (state: RootState) =>
  state.documentVersions.error;