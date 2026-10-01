import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  deleteDocumentApi,
  getDocumentCategoriesApi,
  getDocumentsApi,
  getRecentDocumentsApi,
  getTrashDocumentsApi,
  moveDocumentApi,
  permanentlyDeleteDocumentApi,
  renameDocumentApi,
  reprocessDocumentApi,
  replaceDocumentContentApi,
  restoreDocumentApi,
  searchDocumentsApi,
  uploadDocumentApi,
} from "./documentApi";

import type {
  CategoryCount,
  Document,
  DocumentSearchScope,
  DocumentState,
  MoveDocumentRequest,
  RenameDocumentRequest,
  UploadDocumentRequest,
} from "./documentTypes";

// -------------------------------------------------------------------------
// INITIAL STATE
// -------------------------------------------------------------------------

const initialState: DocumentState = {
  documents: [],

  recentDocuments: [],
  recentDocumentsLoading: false,

  trashDocuments: [],
  trashLoading: false,
  restoring: false,
  permanentlyDeleting: false,

  loading: false,
  uploading: false,
  replacing: false,
  renaming: false,
  moving: false,
  reprocessing: false,

  categories: [],
  categoriesLoading: false,

  search: {
    query: "",
    category: null,
    scope: "ALL",
    page: 0,
    size: 20,
    totalElements: 0,
    totalPages: 0,
    searching: false,
  },

  error: null,
};

// -------------------------------------------------------------------------
// FETCH DOCUMENTS
// -------------------------------------------------------------------------

export const fetchDocuments = createAsyncThunk<
  Document[],
  string | null | undefined,
  { rejectValue: string }
>("documents/fetchDocuments", async (folderId, { rejectWithValue }) => {
  try {
    return await getDocumentsApi(folderId);
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message ?? "Failed to load documents.",
    );
  }
});

// -------------------------------------------------------------------------
// FETCH RECENT DOCUMENTS
// -------------------------------------------------------------------------

export const fetchRecentDocuments = createAsyncThunk<
  Document[],
  { page?: number; size?: number } | undefined,
  { rejectValue: string }
>(
  "documents/fetchRecentDocuments",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await getRecentDocumentsApi(
        params.page ?? 0,
        params.size ?? 6,
      );

      return response.content;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ?? "Failed to load recent documents.",
      );
    }
  },
);

// -------------------------------------------------------------------------
// SEARCH DOCUMENTS
// -------------------------------------------------------------------------

export const searchDocuments = createAsyncThunk<
  Awaited<ReturnType<typeof searchDocumentsApi>>,
  {
    query?: string;
    category?: string | null;
    scope?: DocumentSearchScope;
    page?: number;
    size?: number;
  },
  { rejectValue: string }
>("documents/searchDocuments", async (params, { rejectWithValue }) => {
  try {
    return await searchDocumentsApi({
      ...params,
      category: params.category ?? undefined,
    });
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message ?? "Failed to search documents.",
    );
  }
});

// -------------------------------------------------------------------------
// UPLOAD DOCUMENT
// -------------------------------------------------------------------------

export const uploadDocument = createAsyncThunk<
  Document,
  UploadDocumentRequest,
  { rejectValue: string }
>("documents/uploadDocument", async (request, { rejectWithValue }) => {
  try {
    return await uploadDocumentApi(request);
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message ?? "Failed to upload document.",
    );
  }
});

// -------------------------------------------------------------------------
// RENAME DOCUMENT
// -------------------------------------------------------------------------

export const renameDocument = createAsyncThunk<
  Document,
  {
    documentId: string;
    request: RenameDocumentRequest;
  },
  { rejectValue: string }
>(
  "documents/renameDocument",
  async ({ documentId, request }, { rejectWithValue }) => {
    try {
      return await renameDocumentApi(documentId, request);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ?? "Failed to rename document.",
      );
    }
  },
);

// -------------------------------------------------------------------------
// MOVE DOCUMENT
// -------------------------------------------------------------------------

export const moveDocument = createAsyncThunk<
  Document,
  {
    documentId: string;
    request: MoveDocumentRequest;
  },
  { rejectValue: string }
>(
  "documents/moveDocument",
  async ({ documentId, request }, { rejectWithValue }) => {
    try {
      return await moveDocumentApi(documentId, request);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ?? "Failed to move document.",
      );
    }
  },
);

// -------------------------------------------------------------------------
// DELETE DOCUMENT
// -------------------------------------------------------------------------

export const deleteDocument = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("documents/deleteDocument", async (documentId, { rejectWithValue }) => {
  try {
    await deleteDocumentApi(documentId);

    return documentId;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message ?? "Failed to delete document.",
    );
  }
});

// -------------------------------------------------------------------------
// FETCH TRASH DOCUMENTS
// -------------------------------------------------------------------------

export const fetchTrashDocuments = createAsyncThunk<
  Awaited<ReturnType<typeof getTrashDocumentsApi>>,
  { page?: number; size?: number } | undefined,
  { rejectValue: string }
>(
  "documents/fetchTrashDocuments",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await getTrashDocumentsApi(
        params.page ?? 0,
        params.size ?? 20,
      );
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ?? "Failed to load Trash.",
      );
    }
  },
);

// -------------------------------------------------------------------------
// RESTORE DOCUMENT FROM TRASH
// -------------------------------------------------------------------------

export const restoreDocument = createAsyncThunk<
  Document,
  string,
  { rejectValue: string }
>(
  "documents/restoreDocument",
  async (documentId, { rejectWithValue }) => {
    try {
      return await restoreDocumentApi(documentId);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ?? "Failed to restore document.",
      );
    }
  },
);

// -------------------------------------------------------------------------
// PERMANENTLY DELETE DOCUMENT
// -------------------------------------------------------------------------

export const permanentlyDeleteDocument = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>(
  "documents/permanentlyDeleteDocument",
  async (documentId, { rejectWithValue }) => {
    try {
      await permanentlyDeleteDocumentApi(documentId);

      return documentId;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ??
          "Failed to permanently delete document.",
      );
    }
  },
);

// -------------------------------------------------------------------------
// FETCH DOCUMENT CATEGORIES
// -------------------------------------------------------------------------

export const fetchDocumentCategories = createAsyncThunk<
  CategoryCount[],
  void,
  { rejectValue: string }
>("documents/fetchDocumentCategories", async (_, { rejectWithValue }) => {
  try {
    return await getDocumentCategoriesApi();
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message ?? "Failed to load document categories.",
    );
  }
});

// -------------------------------------------------------------------------
// REPLACE DOCUMENT CONTENT
// -------------------------------------------------------------------------

export const replaceDocumentContent = createAsyncThunk<
  Document,
  {
    documentId: string;
    file: File;
  },
  { rejectValue: string }
>(
  "documents/replaceDocumentContent",
  async ({ documentId, file }, { rejectWithValue }) => {
    try {
      return await replaceDocumentContentApi(documentId, file);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ?? "Failed to replace document content.",
      );
    }
  },
);

// -------------------------------------------------------------------------
// REPROCESS DOCUMENT WITH AI
// -------------------------------------------------------------------------

export const reprocessDocument = createAsyncThunk<
  Document,
  string,
  { rejectValue: string }
>("documents/reprocessDocument", async (documentId, { rejectWithValue }) => {
  try {
    return await reprocessDocumentApi(documentId);
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message ?? "Failed to start AI processing.",
    );
  }
});

// -------------------------------------------------------------------------
// SLICE
// -------------------------------------------------------------------------

const documentSlice = createSlice({
  name: "documents",

  initialState,

  reducers: {
    // ------------------------------------------------------------
    // CLEAR ERROR
    // ------------------------------------------------------------

    clearDocumentError: (state) => {
      state.error = null;
    },

    // ------------------------------------------------------------
    // CLEAR DOCUMENTS
    // ------------------------------------------------------------

    clearDocuments: (state) => {
      state.documents = [];
    },

    // ------------------------------------------------------------
    // RESET DOCUMENTS
    // ------------------------------------------------------------

    resetDocuments: (state) => {
      state.documents = [];

      state.recentDocuments = [];
      state.recentDocumentsLoading = false;

      state.trashDocuments = [];
      state.trashLoading = false;
      state.restoring = false;
      state.permanentlyDeleting = false;

      state.loading = false;
      state.uploading = false;
      state.replacing = false;
      state.renaming = false;
      state.moving = false;
      state.reprocessing = false;

      state.categories = [];
      state.categoriesLoading = false;

      state.search = {
        query: "",
        category: null,
        scope: "ALL",
        page: 0,
        size: 20,
        totalElements: 0,
        totalPages: 0,
        searching: false,
      };

      state.error = null;
    },

    // ------------------------------------------------------------
    // CLEAR SEARCH
    // ------------------------------------------------------------

    clearDocumentSearch: (state) => {
      state.search.query = "";
      state.search.category = null;
      state.search.scope = "ALL";
      state.search.page = 0;
      state.search.totalElements = 0;
      state.search.totalPages = 0;
      state.search.searching = false;
    },
  },

  // -----------------------------------------------------------------------
  // EXTRA REDUCERS
  // -----------------------------------------------------------------------

  extraReducers: (builder) => {
    builder

      // ============================================================
      // FETCH DOCUMENTS
      // ============================================================

      .addCase(fetchDocuments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchDocuments.fulfilled, (state, action) => {
        state.loading = false;
        state.documents = action.payload;
      })

      .addCase(fetchDocuments.rejected, (state, action) => {
        state.loading = false;

        state.error = action.payload ?? "Failed to load documents.";
      })

      // ============================================================
      // FETCH RECENT DOCUMENTS
      // ============================================================

      .addCase(fetchRecentDocuments.pending, (state) => {
        state.recentDocumentsLoading = true;
      })

      .addCase(fetchRecentDocuments.fulfilled, (state, action) => {
        state.recentDocumentsLoading = false;
        state.recentDocuments = action.payload;
      })

      .addCase(fetchRecentDocuments.rejected, (state, action) => {
        state.recentDocumentsLoading = false;

        state.error = action.payload ?? "Failed to load recent documents.";
      })

      // ============================================================
      // SEARCH DOCUMENTS
      // ============================================================

      .addCase(searchDocuments.pending, (state, action) => {
        state.search.searching = true;
        state.error = null;

        state.search.query = action.meta.arg.query?.trim() ?? "";

        state.search.category = action.meta.arg.category ?? null;

        state.search.scope = action.meta.arg.scope ?? "ALL";

        state.search.page = action.meta.arg.page ?? 0;

        state.search.size = action.meta.arg.size ?? 20;
      })

      .addCase(searchDocuments.fulfilled, (state, action) => {
        state.search.searching = false;

        state.documents = action.payload.content;

        state.search.totalElements = action.payload.totalElements;

        state.search.totalPages = action.payload.totalPages;
      })

      .addCase(searchDocuments.rejected, (state, action) => {
        state.search.searching = false;

        state.error = action.payload ?? "Failed to search documents.";
      })

      // ============================================================
      // UPLOAD DOCUMENT
      // ============================================================

      .addCase(uploadDocument.pending, (state) => {
        state.uploading = true;
        state.error = null;
      })

      .addCase(uploadDocument.fulfilled, (state, action) => {
        state.uploading = false;

        state.documents.unshift(action.payload);
      })

      .addCase(uploadDocument.rejected, (state, action) => {
        state.uploading = false;

        state.error = action.payload ?? "Failed to upload document.";
      })

      // ============================================================
      // RENAME DOCUMENT
      // ============================================================

      .addCase(renameDocument.pending, (state) => {
        state.renaming = true;
        state.error = null;
      })

      .addCase(renameDocument.fulfilled, (state, action) => {
        state.renaming = false;

        const index = state.documents.findIndex(
          (document) => document.id === action.payload.id,
        );

        if (index !== -1) {
          state.documents[index] = action.payload;
        }
      })

      .addCase(renameDocument.rejected, (state, action) => {
        state.renaming = false;

        state.error = action.payload ?? "Failed to rename document.";
      })

      // ============================================================
      // MOVE DOCUMENT
      // ============================================================

      .addCase(moveDocument.pending, (state) => {
        state.moving = true;
        state.error = null;
      })

      .addCase(moveDocument.fulfilled, (state, action) => {
        state.moving = false;

        const index = state.documents.findIndex(
          (document) => document.id === action.payload.id,
        );

        if (index !== -1) {
          state.documents[index] = action.payload;
        }
      })

      .addCase(moveDocument.rejected, (state, action) => {
        state.moving = false;

        state.error = action.payload ?? "Failed to move document.";
      })

      // ============================================================
      // DELETE DOCUMENT
      // ============================================================

      .addCase(deleteDocument.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(deleteDocument.fulfilled, (state, action) => {
        state.loading = false;

        state.documents = state.documents.filter(
          (document) => document.id !== action.payload,
        );

        state.recentDocuments = state.recentDocuments.filter(
          (document) => document.id !== action.payload,
        );
      })

      .addCase(deleteDocument.rejected, (state, action) => {
        state.loading = false;

        state.error = action.payload ?? "Failed to delete document.";
      })

      // ============================================================
      // FETCH TRASH DOCUMENTS
      // ============================================================

      .addCase(fetchTrashDocuments.pending, (state) => {
        state.trashLoading = true;
        state.error = null;
      })

      .addCase(fetchTrashDocuments.fulfilled, (state, action) => {
        state.trashLoading = false;

        state.trashDocuments = action.payload.content;
      })

      .addCase(fetchTrashDocuments.rejected, (state, action) => {
        state.trashLoading = false;

        state.error = action.payload ?? "Failed to load Trash.";
      })

      // ============================================================
      // RESTORE DOCUMENT
      // ============================================================

      .addCase(restoreDocument.pending, (state) => {
        state.restoring = true;
        state.error = null;
      })

      .addCase(restoreDocument.fulfilled, (state, action) => {
        state.restoring = false;

        state.trashDocuments = state.trashDocuments.filter(
          (document) => document.id !== action.payload.id,
        );
      })

      .addCase(restoreDocument.rejected, (state, action) => {
        state.restoring = false;

        state.error = action.payload ?? "Failed to restore document.";
      })

      // ============================================================
      // PERMANENTLY DELETE DOCUMENT
      // ============================================================

      .addCase(permanentlyDeleteDocument.pending, (state) => {
        state.permanentlyDeleting = true;
        state.error = null;
      })

      .addCase(permanentlyDeleteDocument.fulfilled, (state, action) => {
        state.permanentlyDeleting = false;

        state.trashDocuments = state.trashDocuments.filter(
          (document) => document.id !== action.payload,
        );
      })

      .addCase(permanentlyDeleteDocument.rejected, (state, action) => {
        state.permanentlyDeleting = false;

        state.error =
          action.payload ?? "Failed to permanently delete document.";
      })

      // ============================================================
      // FETCH CATEGORIES
      // ============================================================

      .addCase(fetchDocumentCategories.pending, (state) => {
        state.categoriesLoading = true;
        state.error = null;
      })

      .addCase(fetchDocumentCategories.fulfilled, (state, action) => {
        state.categoriesLoading = false;
        state.categories = action.payload;
      })

      .addCase(fetchDocumentCategories.rejected, (state, action) => {
        state.categoriesLoading = false;

        state.error = action.payload ?? "Failed to load document categories.";
      })

      // ============================================================
      // REPLACE DOCUMENT CONTENT
      // ============================================================

      .addCase(replaceDocumentContent.pending, (state) => {
        state.replacing = true;
        state.error = null;
      })

      .addCase(replaceDocumentContent.fulfilled, (state, action) => {
        state.replacing = false;

        const index = state.documents.findIndex(
          (document) => document.id === action.payload.id,
        );

        if (index !== -1) {
          state.documents[index] = action.payload;
        }

        const recentIndex = state.recentDocuments.findIndex(
          (document) => document.id === action.payload.id,
        );

        if (recentIndex !== -1) {
          state.recentDocuments[recentIndex] = action.payload;
        }
      })

      .addCase(replaceDocumentContent.rejected, (state, action) => {
        state.replacing = false;

        state.error = action.payload ?? "Failed to replace document content.";
      })

      // ============================================================
      // REPROCESS DOCUMENT WITH AI
      // ============================================================

      .addCase(reprocessDocument.pending, (state) => {
        state.reprocessing = true;
        state.error = null;
      })

      .addCase(reprocessDocument.fulfilled, (state, action) => {
        state.reprocessing = false;

        const index = state.documents.findIndex(
          (document) => document.id === action.payload.id,
        );

        if (index !== -1) {
          state.documents[index] = action.payload;
        }

        const recentIndex = state.recentDocuments.findIndex(
          (document) => document.id === action.payload.id,
        );

        if (recentIndex !== -1) {
          state.recentDocuments[recentIndex] = action.payload;
        }
      })

      .addCase(reprocessDocument.rejected, (state, action) => {
        state.reprocessing = false;

        state.error = action.payload ?? "Failed to start AI processing.";
      });
  },
});

// -------------------------------------------------------------------------
// ACTIONS
// -------------------------------------------------------------------------

export const {
  clearDocumentError,
  clearDocuments,
  resetDocuments,
  clearDocumentSearch,
} = documentSlice.actions;

// -------------------------------------------------------------------------
// REDUCER
// -------------------------------------------------------------------------

export default documentSlice.reducer;

