import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  deleteDocumentApi,
  getDocumentCategoriesApi,
  getDocumentsApi,
  moveDocumentApi,
  renameDocumentApi,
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

const initialState: DocumentState = {
  documents: [],

  loading: false,
  uploading: false,
  renaming: false,
  moving: false,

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
// SEARCH DOCUMENTS
// -------------------------------------------------------------------------

export const searchDocuments = createAsyncThunk<
  {
    documents: Document[];
    totalElements: number;
    totalPages: number;
    page: number;
    size: number;
  },
  {
    query?: string;
    category?: string | null;
    scope?: DocumentSearchScope;
    page?: number;
    size?: number;
  },
  { rejectValue: string }
>(
  "documents/searchDocuments",
  async (
    { query = "", category = null, scope = "ALL", page = 0, size = 20 },
    { rejectWithValue },
  ) => {
    try {
      const response = await searchDocumentsApi({
        q: query,
        category: category ?? undefined,
        scope,
        page,
        size,
      });

      return {
        documents: response.content,
        totalElements: response.totalElements,
        totalPages: response.totalPages,
        page: response.number,
        size: response.size,
      };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ?? "Failed to search documents.",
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
// UPLOAD DOCUMENT
// -------------------------------------------------------------------------

export const uploadDocument = createAsyncThunk<
  Document,
  UploadDocumentRequest,
  { rejectValue: string }
>("documents/uploadDocument", async (data, { rejectWithValue }) => {
  try {
    return await uploadDocumentApi(data);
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
    name: string;
  },
  { rejectValue: string }
>(
  "documents/renameDocument",
  async ({ documentId, name }, { rejectWithValue }) => {
    try {
      const request: RenameDocumentRequest = {
        name,
      };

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
    folderId: string | null;
  },
  { rejectValue: string }
>(
  "documents/moveDocument",
  async ({ documentId, folderId }, { rejectWithValue }) => {
    try {
      const request: MoveDocumentRequest = {
        folderId,
      };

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
// SLICE
// -------------------------------------------------------------------------

const documentSlice = createSlice({
  name: "documents",
  initialState,

  reducers: {
    clearDocumentError: (state) => {
      state.error = null;
    },

    clearDocuments: (state) => {
      state.documents = [];
    },

    resetDocuments: (state) => {
      state.documents = [];

      state.loading = false;
      state.uploading = false;
      state.renaming = false;
      state.moving = false;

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
  },

  extraReducers: (builder) => {
    builder

      // ------------------------------------------------------------
      // FETCH
      // ------------------------------------------------------------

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

      // ------------------------------------------------------------
      // SEARCH
      // ------------------------------------------------------------

      .addCase(searchDocuments.pending, (state, action) => {
        state.search.searching = true;

        state.search.query = action.meta.arg.query ?? "";

        state.search.category = action.meta.arg.category ?? null;

        state.search.scope = action.meta.arg.scope ?? "ALL";

        state.search.page = action.meta.arg.page ?? 0;

        state.search.size = action.meta.arg.size ?? 20;

        state.error = null;
      })

      .addCase(searchDocuments.fulfilled, (state, action) => {
        state.search.searching = false;

        state.documents = action.payload.documents;

        state.search.page = action.payload.page;

        state.search.size = action.payload.size;

        state.search.totalElements = action.payload.totalElements;

        state.search.totalPages = action.payload.totalPages;
      })

      .addCase(searchDocuments.rejected, (state, action) => {
        state.search.searching = false;

        state.error = action.payload ?? "Failed to search documents.";
      })

      // ------------------------------------------------------------
      // CATEGORIES
      // ------------------------------------------------------------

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

      // ------------------------------------------------------------
      // UPLOAD
      // ------------------------------------------------------------

      .addCase(uploadDocument.pending, (state) => {
        state.uploading = true;
        state.error = null;
      })

      .addCase(uploadDocument.fulfilled, (state, action) => {
        state.uploading = false;

        state.documents.push(action.payload);
      })

      .addCase(uploadDocument.rejected, (state, action) => {
        state.uploading = false;

        state.error = action.payload ?? "Failed to upload document.";
      })

      // ------------------------------------------------------------
      // RENAME
      // ------------------------------------------------------------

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

      // ------------------------------------------------------------
      // MOVE
      // ------------------------------------------------------------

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

      // ------------------------------------------------------------
      // DELETE
      // ------------------------------------------------------------

      .addCase(deleteDocument.pending, (state) => {
        state.error = null;
      })

      .addCase(deleteDocument.fulfilled, (state, action) => {
        state.documents = state.documents.filter(
          (document) => document.id !== action.payload,
        );
      })

      .addCase(deleteDocument.rejected, (state, action) => {
        state.error = action.payload ?? "Failed to delete document.";
      });
  },
});

// -------------------------------------------------------------------------
// ACTIONS
// -------------------------------------------------------------------------

export const { clearDocumentError, clearDocuments, resetDocuments } =
  documentSlice.actions;

export default documentSlice.reducer;
