import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import {
  createFolderApi,
  deleteFolderApi,
  getFolderPathApi,
  getFoldersApi,
  moveFolderApi,
  renameFolderApi,
} from "./folderApi";

import type {
  CreateFolderRequest,
  Folder,
  FolderState,
  MoveFolderRequest,
  RenameFolderRequest,
} from "./folderTypes";

// ---------------------------------------------------------
// INITIAL STATE
// ---------------------------------------------------------

const initialState: FolderState = {
  folders: [],
  activeFolderId: null,
  breadcrumb: [],

  loading: false,
  creating: false,
  updating: false,
  deleting: false,

  error: null,
};

// ---------------------------------------------------------
// THUNKS
// ---------------------------------------------------------

// Get root folders or subfolders
export const fetchFolders = createAsyncThunk<
  Folder[],
  string | null | undefined,
  { rejectValue: string }
>(
  "folders/fetchFolders",
  async (parentId, { rejectWithValue }) => {
    try {
      return await getFoldersApi(parentId);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to load folders"
      );
    }
  }
);

// Get breadcrumb path
export const fetchFolderPath = createAsyncThunk<
  Folder[],
  string,
  { rejectValue: string }
>(
  "folders/fetchFolderPath",
  async (folderId, { rejectWithValue }) => {
    try {
      return await getFolderPathApi(folderId);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to load folder path"
      );
    }
  }
);

// Create folder
export const createFolder = createAsyncThunk<
  Folder,
  CreateFolderRequest,
  { rejectValue: string }
>(
  "folders/createFolder",
  async (data, { rejectWithValue }) => {
    try {
      return await createFolderApi(data);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to create folder"
      );
    }
  }
);

// Rename folder
export const renameFolder = createAsyncThunk<
  Folder,
  { folderId: string; data: RenameFolderRequest },
  { rejectValue: string }
>(
  "folders/renameFolder",
  async ({ folderId, data }, { rejectWithValue }) => {
    try {
      return await renameFolderApi(folderId, data);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to rename folder"
      );
    }
  }
);

// Move folder
export const moveFolder = createAsyncThunk<
  Folder,
  { folderId: string; data: MoveFolderRequest },
  { rejectValue: string }
>(
  "folders/moveFolder",
  async ({ folderId, data }, { rejectWithValue }) => {
    try {
      return await moveFolderApi(folderId, data);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to move folder"
      );
    }
  }
);

// Delete folder
export const deleteFolder = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>(
  "folders/deleteFolder",
  async (folderId, { rejectWithValue }) => {
    try {
      await deleteFolderApi(folderId);
      return folderId;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to delete folder"
      );
    }
  }
);

// ---------------------------------------------------------
// SLICE
// ---------------------------------------------------------

const folderSlice = createSlice({
  name: "folders",
  initialState,

  reducers: {
    // Change current folder
    setActiveFolder: (
      state,
      action: PayloadAction<string | null>
    ) => {
      state.activeFolderId = action.payload;
    },

    // Clear folder error
    clearFolderError: (state) => {
      state.error = null;
    },

    // Reset folder state
    resetFolders: () => initialState,
  },

  extraReducers: (builder) => {
    // -----------------------------------------------------
    // FETCH FOLDERS
    // -----------------------------------------------------

    builder
      .addCase(fetchFolders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchFolders.fulfilled, (state, action) => {
        state.loading = false;
        state.folders = action.payload;
      })

      .addCase(fetchFolders.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || "Failed to load folders";
      });

    // -----------------------------------------------------
    // FETCH FOLDER PATH
    // -----------------------------------------------------

    builder
      .addCase(fetchFolderPath.pending, (state) => {
        state.error = null;
      })

      .addCase(fetchFolderPath.fulfilled, (state, action) => {
        state.breadcrumb = action.payload;
      })

      .addCase(fetchFolderPath.rejected, (state, action) => {
        state.error =
          action.payload || "Failed to load folder path";
      });

    // -----------------------------------------------------
    // CREATE FOLDER
    // -----------------------------------------------------

    builder
      .addCase(createFolder.pending, (state) => {
        state.creating = true;
        state.error = null;
      })

      .addCase(createFolder.fulfilled, (state, action) => {
        state.creating = false;

        state.folders.push(action.payload);
      })

      .addCase(createFolder.rejected, (state, action) => {
        state.creating = false;
        state.error =
          action.payload || "Failed to create folder";
      });

    // -----------------------------------------------------
    // RENAME FOLDER
    // -----------------------------------------------------

    builder
      .addCase(renameFolder.pending, (state) => {
        state.updating = true;
        state.error = null;
      })

      .addCase(renameFolder.fulfilled, (state, action) => {
        state.updating = false;

        const index = state.folders.findIndex(
          (folder) => folder.id === action.payload.id
        );

        if (index !== -1) {
          state.folders[index] = action.payload;
        }

        const breadcrumbIndex =
          state.breadcrumb.findIndex(
            (folder) => folder.id === action.payload.id
          );

        if (breadcrumbIndex !== -1) {
          state.breadcrumb[breadcrumbIndex] =
            action.payload;
        }
      })

      .addCase(renameFolder.rejected, (state, action) => {
        state.updating = false;
        state.error =
          action.payload || "Failed to rename folder";
      });

    // -----------------------------------------------------
    // MOVE FOLDER
    // -----------------------------------------------------

    builder
      .addCase(moveFolder.pending, (state) => {
        state.updating = true;
        state.error = null;
      })

      .addCase(moveFolder.fulfilled, (state, action) => {
        state.updating = false;

        state.folders = state.folders.filter(
          (folder) => folder.id !== action.payload.id
        );
      })

      .addCase(moveFolder.rejected, (state, action) => {
        state.updating = false;
        state.error =
          action.payload || "Failed to move folder";
      });

    // -----------------------------------------------------
    // DELETE FOLDER
    // -----------------------------------------------------

    builder
      .addCase(deleteFolder.pending, (state) => {
        state.deleting = true;
        state.error = null;
      })

      .addCase(deleteFolder.fulfilled, (state, action) => {
        state.deleting = false;

        state.folders = state.folders.filter(
          (folder) => folder.id !== action.payload
        );

        state.breadcrumb = state.breadcrumb.filter(
          (folder) => folder.id !== action.payload
        );

        if (state.activeFolderId === action.payload) {
          state.activeFolderId = null;
        }
      })

      .addCase(deleteFolder.rejected, (state, action) => {
        state.deleting = false;
        state.error =
          action.payload || "Failed to delete folder";
      });
  },
});

// ---------------------------------------------------------
// ACTIONS
// ---------------------------------------------------------

export const {
  setActiveFolder,
  clearFolderError,
  resetFolders,
} = folderSlice.actions;

// ---------------------------------------------------------
// REDUCER
// ---------------------------------------------------------

export default folderSlice.reducer;