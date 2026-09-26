import {
  createAsyncThunk,
  createSlice,
} from "@reduxjs/toolkit";

import {
  deleteDocumentApi,
  getDocumentsApi,
  moveDocumentApi,
  renameDocumentApi,
  uploadDocumentApi,
} from "./documentApi";

import type {
  Document,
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
  error: null,
};

export const fetchDocuments = createAsyncThunk<
  Document[],
  string | null | undefined,
  { rejectValue: string }
>(
  "documents/fetchDocuments",
  async (folderId, { rejectWithValue }) => {
    try {
      return await getDocumentsApi(folderId);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ??
          "Failed to load documents."
      );
    }
  }
);

export const uploadDocument = createAsyncThunk<
  Document,
  UploadDocumentRequest,
  { rejectValue: string }
>(
  "documents/uploadDocument",
  async (data, { rejectWithValue }) => {
    try {
      return await uploadDocumentApi(data);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ??
          "Failed to upload document."
      );
    }
  }
);

export const renameDocument = createAsyncThunk<
  Document,
  {
    documentId: string;
    name: string;
  },
  { rejectValue: string }
>(
  "documents/renameDocument",
  async (
    { documentId, name },
    { rejectWithValue }
  ) => {
    try {
      const request: RenameDocumentRequest = {
        name,
      };

      return await renameDocumentApi(
        documentId,
        request
      );
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ??
          "Failed to rename document."
      );
    }
  }
);

// ------------------------------------------------------------
// MOVE DOCUMENT
// ------------------------------------------------------------

export const moveDocument = createAsyncThunk<
  Document,
  {
    documentId: string;
    folderId: string | null;
  },
  { rejectValue: string }
>(
  "documents/moveDocument",
  async (
    { documentId, folderId },
    { rejectWithValue }
  ) => {
    try {
      const request: MoveDocumentRequest = {
        folderId,
      };

      return await moveDocumentApi(
        documentId,
        request
      );
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ??
          "Failed to move document."
      );
    }
  }
);

export const deleteDocument = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>(
  "documents/deleteDocument",
  async (documentId, { rejectWithValue }) => {
    try {
      await deleteDocumentApi(documentId);

      return documentId;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ??
          "Failed to delete document."
      );
    }
  }
);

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
        state.error =
          action.payload ?? "Failed to load documents.";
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
        state.error =
          action.payload ?? "Failed to upload document.";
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
          (document) => document.id === action.payload.id
        );

        if (index !== -1) {
          state.documents[index] = action.payload;
        }
      })

      .addCase(renameDocument.rejected, (state, action) => {
        state.renaming = false;

        state.error =
          action.payload ?? "Failed to rename document.";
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
          (document) => document.id === action.payload.id
        );

        if (index !== -1) {
          state.documents[index] = action.payload;
        }
      })

      .addCase(moveDocument.rejected, (state, action) => {
        state.moving = false;

        state.error =
          action.payload ?? "Failed to move document.";
      })

      // ------------------------------------------------------------
      // DELETE
      // ------------------------------------------------------------

      .addCase(deleteDocument.pending, (state) => {
        state.error = null;
      })

      .addCase(deleteDocument.fulfilled, (state, action) => {
        state.documents = state.documents.filter(
          (document) => document.id !== action.payload
        );
      })

      .addCase(deleteDocument.rejected, (state, action) => {
        state.error =
          action.payload ?? "Failed to delete document.";
      });
  },
});

export const {
  clearDocumentError,
  clearDocuments,
  resetDocuments,
} = documentSlice.actions;

export default documentSlice.reducer;