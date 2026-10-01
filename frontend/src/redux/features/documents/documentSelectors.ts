import type { RootState } from "../../store";

export const selectDocumentState = (state: RootState) =>
  state.documents;

export const selectDocuments = (state: RootState) =>
  state.documents.documents;

export const selectDocumentsLoading = (state: RootState) =>
  state.documents.loading;

export const selectDocumentsUploading = (state: RootState) =>
  state.documents.uploading;

export const selectDocumentRenaming = (state: RootState) =>
  state.documents.renaming;

export const selectDocumentError = (state: RootState) =>
  state.documents.error;

export const selectDocumentSearch = (state: RootState) =>
  state.documents.search;

export const selectDocumentSearchQuery = (state: RootState) =>
  state.documents.search.query;

export const selectDocumentSearchScope = (state: RootState) =>
  state.documents.search.scope;

export const selectDocumentSearchCategory = (state: RootState) =>
  state.documents.search.category;

export const selectDocumentSearchLoading = (state: RootState) =>
  state.documents.search.searching;

export const selectDocumentSearchTotalElements = (
  state: RootState,
) => state.documents.search.totalElements;

export const selectDocumentSearchTotalPages = (
  state: RootState,
) => state.documents.search.totalPages;

export const selectDocumentCategories = (state: RootState) =>
  state.documents.categories;

export const selectDocumentCategoriesLoading = (
  state: RootState,
) => state.documents.categoriesLoading;
export const selectDocumentReplacing = (state: RootState) =>
  state.documents.replacing;

export const selectDocumentReprocessing = (
  state: RootState,
) => state.documents.reprocessing;

export const selectRecentDocuments = (state: RootState) =>
  state.documents.recentDocuments;

export const selectRecentDocumentsLoading = (state: RootState) =>
  state.documents.recentDocumentsLoading;

export const selectTrashDocuments = (state: RootState) =>
  state.documents.trashDocuments;

export const selectTrashDocumentsLoading = (state: RootState) =>
  state.documents.trashLoading;

export const selectDocumentRestoring = (state: RootState) =>
  state.documents.restoring;

export const selectDocumentPermanentlyDeleting = (state: RootState) =>
  state.documents.permanentlyDeleting;

