import type { RootState } from "../../store";

// ---------------------------------------------------------
// FOLDER STATE
// ---------------------------------------------------------

export const selectFolderState = (state: RootState) => state.folders;

// ---------------------------------------------------------
// ROOT FOLDERS
// ---------------------------------------------------------

export const selectFolders = (state: RootState) => state.folders.folders;

// ---------------------------------------------------------
// CURRENT FOLDER CHILDREN
// ---------------------------------------------------------

export const selectCurrentFolderChildren = (state: RootState) =>
  state.folders.currentFolderChildren;

// ---------------------------------------------------------
// ACTIVE FOLDER
// ---------------------------------------------------------

export const selectActiveFolderId = (state: RootState) =>
  state.folders.activeFolderId;

// ---------------------------------------------------------
// BREADCRUMB
// ---------------------------------------------------------

export const selectFolderBreadcrumb = (state: RootState) =>
  state.folders.breadcrumb;

// ---------------------------------------------------------
// LOADING STATES
// ---------------------------------------------------------

export const selectFoldersLoading = (state: RootState) => state.folders.loading;

export const selectFolderChildrenLoading = (state: RootState) =>
  state.folders.childrenLoading;

export const selectFolderCreating = (state: RootState) =>
  state.folders.creating;

export const selectFolderUpdating = (state: RootState) =>
  state.folders.updating;

export const selectFolderDeleting = (state: RootState) =>
  state.folders.deleting;

// ---------------------------------------------------------
// ERROR
// ---------------------------------------------------------

export const selectFolderError = (state: RootState) => state.folders.error;
