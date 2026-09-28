import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  getDocumentVersionContentApi,
  getDocumentVersionsApi,
  restoreDocumentVersionApi,
} from "./documentVersionApi";

import type {
  DocumentVersion,
  DocumentVersionState,
} from "./documentVersionTypes";

const initialState: DocumentVersionState = {
  versions: [],
  loading: false,
  restoring: false,
  downloading: false,
  error: null,
};

// -------------------------------------------------------------------------
// FETCH VERSION HISTORY
// -------------------------------------------------------------------------

export const fetchDocumentVersions = createAsyncThunk<
  DocumentVersion[],
  string,
  { rejectValue: string }
>(
  "documentVersions/fetchDocumentVersions",
  async (documentId, { rejectWithValue }) => {
    try {
      return await getDocumentVersionsApi(documentId);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ??
          "Failed to load document versions.",
      );
    }
  },
);

// -------------------------------------------------------------------------
// DOWNLOAD VERSION
// -------------------------------------------------------------------------

export const downloadDocumentVersion = createAsyncThunk<
  { blob: Blob; versionId: string },
  {
    documentId: string;
    versionId: string;
  },
  { rejectValue: string }
>(
  "documentVersions/downloadDocumentVersion",
  async ({ documentId, versionId }, { rejectWithValue }) => {
    try {
      const blob = await getDocumentVersionContentApi(
        documentId,
        versionId,
        true,
      );

      return {
        blob,
        versionId,
      };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ??
          "Failed to download document version.",
      );
    }
  },
);

// -------------------------------------------------------------------------
// RESTORE VERSION
// -------------------------------------------------------------------------

export const restoreDocumentVersion = createAsyncThunk<
  string,
  {
    documentId: string;
    versionId: string;
  },
  { rejectValue: string }
>(
  "documentVersions/restoreDocumentVersion",
  async ({ documentId, versionId }, { rejectWithValue }) => {
    try {
      await restoreDocumentVersionApi(documentId, versionId);

      return versionId;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ??
          "Failed to restore document version.",
      );
    }
  },
);

// -------------------------------------------------------------------------
// SLICE
// -------------------------------------------------------------------------

const documentVersionSlice = createSlice({
  name: "documentVersions",
  initialState,

  reducers: {
    clearDocumentVersionError: (state) => {
      state.error = null;
    },

    clearDocumentVersions: (state) => {
      state.versions = [];
    },

    resetDocumentVersions: (state) => {
      state.versions = [];
      state.loading = false;
      state.restoring = false;
      state.downloading = false;
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // ------------------------------------------------------------
      // FETCH VERSION HISTORY
      // ------------------------------------------------------------

      .addCase(fetchDocumentVersions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchDocumentVersions.fulfilled, (state, action) => {
        state.loading = false;
        state.versions = action.payload;
      })

      .addCase(fetchDocumentVersions.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ?? "Failed to load document versions.";
      })

      // ------------------------------------------------------------
      // DOWNLOAD VERSION
      // ------------------------------------------------------------

      .addCase(downloadDocumentVersion.pending, (state) => {
        state.downloading = true;
        state.error = null;
      })

      .addCase(downloadDocumentVersion.fulfilled, (state) => {
        state.downloading = false;
      })

      .addCase(downloadDocumentVersion.rejected, (state, action) => {
        state.downloading = false;
        state.error =
          action.payload ?? "Failed to download document version.";
      })

      // ------------------------------------------------------------
      // RESTORE VERSION
      // ------------------------------------------------------------

      .addCase(restoreDocumentVersion.pending, (state) => {
        state.restoring = true;
        state.error = null;
      })

      .addCase(restoreDocumentVersion.fulfilled, (state) => {
        state.restoring = false;
      })

      .addCase(restoreDocumentVersion.rejected, (state, action) => {
        state.restoring = false;
        state.error =
          action.payload ?? "Failed to restore document version.";
      });
  },
});

// -------------------------------------------------------------------------
// ACTIONS
// -------------------------------------------------------------------------

export const {
  clearDocumentVersionError,
  clearDocumentVersions,
  resetDocumentVersions,
} = documentVersionSlice.actions;

export default documentVersionSlice.reducer;