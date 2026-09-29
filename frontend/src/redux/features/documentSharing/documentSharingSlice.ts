import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  getDocumentSharesApi,
  getSharedDocumentsApi,
  revokeDocumentShareApi,
  shareDocumentApi,
  updateDocumentShareApi,
} from "./documentSharingApi";

import type {
  DocumentShare,
  DocumentSharingState,
  ShareDocumentRequest,
  SharedDocumentPageResponse,
  UpdateDocumentShareRequest,
} from "./documentSharingTypes";

// -------------------------------------------------------------------------
// INITIAL STATE
// -------------------------------------------------------------------------

const initialState: DocumentSharingState = {
  shares: [],

  sharedDocuments: [],
  sharedDocumentsPage: 0,
  sharedDocumentsSize: 20,
  sharedDocumentsTotalElements: 0,
  sharedDocumentsTotalPages: 0,

  loading: false,
  sharing: false,
  updating: false,
  revoking: false,
  sharedDocumentsLoading: false,

  error: null,
};

// -------------------------------------------------------------------------
// FETCH DOCUMENT SHARES
// -------------------------------------------------------------------------

export const fetchDocumentShares = createAsyncThunk<
  DocumentShare[],
  string,
  { rejectValue: string }
>(
  "documentSharing/fetchDocumentShares",
  async (documentId, { rejectWithValue }) => {
    try {
      return await getDocumentSharesApi(documentId);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ??
          "Failed to load document shares.",
      );
    }
  },
);

// -------------------------------------------------------------------------
// SHARE DOCUMENT
// -------------------------------------------------------------------------

export const shareDocument = createAsyncThunk<
  DocumentShare,
  {
    documentId: string;
    request: ShareDocumentRequest;
  },
  { rejectValue: string }
>(
  "documentSharing/shareDocument",
  async ({ documentId, request }, { rejectWithValue }) => {
    try {
      return await shareDocumentApi(documentId, request);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ??
          "Failed to share document.",
      );
    }
  },
);

// -------------------------------------------------------------------------
// UPDATE SHARE ROLE
// -------------------------------------------------------------------------

export const updateDocumentShare = createAsyncThunk<
  DocumentShare,
  {
    documentId: string;
    userId: string;
    request: UpdateDocumentShareRequest;
  },
  { rejectValue: string }
>(
  "documentSharing/updateDocumentShare",
  async (
    { documentId, userId, request },
    { rejectWithValue },
  ) => {
    try {
      return await updateDocumentShareApi(
        documentId,
        userId,
        request,
      );
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ??
          "Failed to update document access.",
      );
    }
  },
);

// -------------------------------------------------------------------------
// REVOKE SHARE
// -------------------------------------------------------------------------

export const revokeDocumentShare = createAsyncThunk<
  string,
  {
    documentId: string;
    userId: string;
  },
  { rejectValue: string }
>(
  "documentSharing/revokeDocumentShare",
  async (
    { documentId, userId },
    { rejectWithValue },
  ) => {
    try {
      await revokeDocumentShareApi(
        documentId,
        userId,
      );

      return userId;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ??
          "Failed to remove document access.",
      );
    }
  },
);

// -------------------------------------------------------------------------
// FETCH SHARED WITH ME
// -------------------------------------------------------------------------

export const fetchSharedDocuments = createAsyncThunk<
  SharedDocumentPageResponse,
  {
    page?: number;
    size?: number;
  },
  { rejectValue: string }
>(
  "documentSharing/fetchSharedDocuments",
  async (
    { page = 0, size = 20 },
    { rejectWithValue },
  ) => {
    try {
      return await getSharedDocumentsApi(page, size);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ??
          "Failed to load shared documents.",
      );
    }
  },
);

// -------------------------------------------------------------------------
// SLICE
// -------------------------------------------------------------------------

const documentSharingSlice = createSlice({
  name: "documentSharing",
  initialState,

  reducers: {
    clearDocumentSharingError: (state) => {
      state.error = null;
    },

    clearDocumentShares: (state) => {
      state.shares = [];
    },

    clearSharedDocuments: (state) => {
      state.sharedDocuments = [];
      state.sharedDocumentsPage = 0;
      state.sharedDocumentsTotalElements = 0;
      state.sharedDocumentsTotalPages = 0;
    },

    resetDocumentSharing: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // ---------------------------------------------------------------
      // FETCH SHARES
      // ---------------------------------------------------------------

      .addCase(
        fetchDocumentShares.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        },
      )

      .addCase(
        fetchDocumentShares.fulfilled,
        (state, action) => {
          state.loading = false;
          state.shares = action.payload;
        },
      )

      .addCase(
        fetchDocumentShares.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ??
            "Failed to load document shares.";
        },
      )

      // ---------------------------------------------------------------
      // SHARE DOCUMENT
      // ---------------------------------------------------------------

      .addCase(
        shareDocument.pending,
        (state) => {
          state.sharing = true;
          state.error = null;
        },
      )

      .addCase(
        shareDocument.fulfilled,
        (state, action) => {
          state.sharing = false;

          const existingIndex =
            state.shares.findIndex(
              (share) =>
                share.userId === action.payload.userId,
            );

          if (existingIndex !== -1) {
            state.shares[existingIndex] =
              action.payload;
          } else {
            state.shares.push(action.payload);
          }
        },
      )

      .addCase(
        shareDocument.rejected,
        (state, action) => {
          state.sharing = false;
          state.error =
            action.payload ??
            "Failed to share document.";
        },
      )

      // ---------------------------------------------------------------
      // UPDATE SHARE ROLE
      // ---------------------------------------------------------------

      .addCase(
        updateDocumentShare.pending,
        (state) => {
          state.updating = true;
          state.error = null;
        },
      )

      .addCase(
        updateDocumentShare.fulfilled,
        (state, action) => {
          state.updating = false;

          const index =
            state.shares.findIndex(
              (share) =>
                share.userId === action.payload.userId,
            );

          if (index !== -1) {
            state.shares[index] =
              action.payload;
          }
        },
      )

      .addCase(
        updateDocumentShare.rejected,
        (state, action) => {
          state.updating = false;
          state.error =
            action.payload ??
            "Failed to update document access.";
        },
      )

      // ---------------------------------------------------------------
      // REVOKE SHARE
      // ---------------------------------------------------------------

      .addCase(
        revokeDocumentShare.pending,
        (state) => {
          state.revoking = true;
          state.error = null;
        },
      )

      .addCase(
        revokeDocumentShare.fulfilled,
        (state, action) => {
          state.revoking = false;

          state.shares =
            state.shares.filter(
              (share) =>
                share.userId !== action.payload,
            );
        },
      )

      .addCase(
        revokeDocumentShare.rejected,
        (state, action) => {
          state.revoking = false;
          state.error =
            action.payload ??
            "Failed to remove document access.";
        },
      )

      // ---------------------------------------------------------------
      // FETCH SHARED WITH ME
      // ---------------------------------------------------------------

      .addCase(
        fetchSharedDocuments.pending,
        (state) => {
          state.sharedDocumentsLoading = true;
          state.error = null;
        },
      )

      .addCase(
        fetchSharedDocuments.fulfilled,
        (state, action) => {
          state.sharedDocumentsLoading = false;

          // Backend returns "items"
          state.sharedDocuments =
            action.payload.items;

          state.sharedDocumentsPage =
            action.payload.page;

          state.sharedDocumentsSize =
            action.payload.size;

          // Backend returns "totalItems"
          state.sharedDocumentsTotalElements =
            action.payload.totalItems;

          state.sharedDocumentsTotalPages =
            action.payload.totalPages;
        },
      )

      .addCase(
        fetchSharedDocuments.rejected,
        (state, action) => {
          state.sharedDocumentsLoading = false;
          state.error =
            action.payload ??
            "Failed to load shared documents.";
        },
      );
  },
});

export const {
  clearDocumentSharingError,
  clearDocumentShares,
  clearSharedDocuments,
  resetDocumentSharing,
} = documentSharingSlice.actions;

export default documentSharingSlice.reducer;