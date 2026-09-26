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
  // Root folders → Sidebar
  folders: [],

  // Children of active folder → Dashboard
  currentFolderChildren: [],

  activeFolderId: null,
  breadcrumb: [],

  loading: false,
  childrenLoading: false,
  creating: false,
  updating: false,
  deleting: false,

  error: null,
};

// ---------------------------------------------------------
// THUNKS
// ---------------------------------------------------------

// Get root folders → Sidebar
export const fetchRootFolders = createAsyncThunk<
  Folder[],
  void,
  { rejectValue: string }
>("folders/fetchRootFolders", async (_, { rejectWithValue }) => {
  try {
    return await getFoldersApi(null);
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to load folders",
    );
  }
});

// Get children of active folder → Dashboard
export const fetchFolderChildren = createAsyncThunk<
  Folder[],
  string,
  { rejectValue: string }
>("folders/fetchFolderChildren", async (parentId, { rejectWithValue }) => {
  try {
    return await getFoldersApi(parentId);
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to load folder contents",
    );
  }
});

// Get breadcrumb path
export const fetchFolderPath = createAsyncThunk<
  Folder[],
  string,
  { rejectValue: string }
>("folders/fetchFolderPath", async (folderId, { rejectWithValue }) => {
  try {
    return await getFolderPathApi(folderId);
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to load folder path",
    );
  }
});

// Create folder
export const createFolder = createAsyncThunk<
  Folder,
  CreateFolderRequest,
  { rejectValue: string }
>("folders/createFolder", async (data, { rejectWithValue }) => {
  try {
    return await createFolderApi(data);
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to create folder",
    );
  }
});

// Rename folder
export const renameFolder = createAsyncThunk<
  Folder,
  { folderId: string; data: RenameFolderRequest },
  { rejectValue: string }
>("folders/renameFolder", async ({ folderId, data }, { rejectWithValue }) => {
  try {
    return await renameFolderApi(folderId, data);
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to rename folder",
    );
  }
});

// Move folder
export const moveFolder = createAsyncThunk<
  Folder,
  { folderId: string; data: MoveFolderRequest },
  { rejectValue: string }
>("folders/moveFolder", async ({ folderId, data }, { rejectWithValue }) => {
  try {
    return await moveFolderApi(folderId, data);
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to move folder",
    );
  }
});

// Delete folder
export const deleteFolder = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("folders/deleteFolder", async (folderId, { rejectWithValue }) => {
  try {
    await deleteFolderApi(folderId);
    return folderId;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to delete folder",
    );
  }
});

// ---------------------------------------------------------
// SLICE
// ---------------------------------------------------------

const folderSlice = createSlice({
  name: "folders",
  initialState,

  reducers: {
    // Change current folder
    setActiveFolder: (state, action: PayloadAction<string | null>) => {
      state.activeFolderId = action.payload;

      // Clear previous folder children when navigating
      state.currentFolderChildren = [];

      // Root navigation clears breadcrumb
      if (action.payload === null) {
        state.breadcrumb = [];
      }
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
    // FETCH ROOT FOLDERS
    // -----------------------------------------------------

    builder
      .addCase(fetchRootFolders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchRootFolders.fulfilled, (state, action) => {
        state.loading = false;
        state.folders = action.payload;
      })

      .addCase(fetchRootFolders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load folders";
      });

    // -----------------------------------------------------
    // FETCH FOLDER CHILDREN
    // -----------------------------------------------------

    builder
      .addCase(fetchFolderChildren.pending, (state) => {
        state.childrenLoading = true;
        state.error = null;
      })

      .addCase(fetchFolderChildren.fulfilled, (state, action) => {
        state.childrenLoading = false;
        state.currentFolderChildren = action.payload;
      })

      .addCase(fetchFolderChildren.rejected, (state, action) => {
        state.childrenLoading = false;
        state.error = action.payload || "Failed to load folder contents";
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
        state.error = action.payload || "Failed to load folder path";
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

        const folder = action.payload;

        // Root folder → add to Sidebar
        if (folder.parentId === null) {
          state.folders.push(folder);
        }

        // Child folder → add to current folder
        if (
          folder.parentId !== null &&
          folder.parentId === state.activeFolderId
        ) {
          state.currentFolderChildren.push(folder);
        }
      })

      .addCase(createFolder.rejected, (state, action) => {
        state.creating = false;
        state.error = action.payload || "Failed to create folder";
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

        const renamedFolder = action.payload;

        // Update root/sidebar folder
        const rootIndex = state.folders.findIndex(
          (folder) => folder.id === renamedFolder.id,
        );

        if (rootIndex !== -1) {
          state.folders[rootIndex] = renamedFolder;
        }

        // Update current folder child
        const childIndex = state.currentFolderChildren.findIndex(
          (folder) => folder.id === renamedFolder.id,
        );

        if (childIndex !== -1) {
          state.currentFolderChildren[childIndex] = renamedFolder;
        }

        // Update breadcrumb
        const breadcrumbIndex = state.breadcrumb.findIndex(
          (folder) => folder.id === renamedFolder.id,
        );

        if (breadcrumbIndex !== -1) {
          state.breadcrumb[breadcrumbIndex] = renamedFolder;
        }
      })

      .addCase(renameFolder.rejected, (state, action) => {
        state.updating = false;
        state.error = action.payload || "Failed to rename folder";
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

        const movedFolder = action.payload;

        // Remove from root list
        state.folders = state.folders.filter(
          (folder) => folder.id !== movedFolder.id,
        );

        // Remove from current children
        state.currentFolderChildren = state.currentFolderChildren.filter(
          (folder) => folder.id !== movedFolder.id,
        );
      })

      .addCase(moveFolder.rejected, (state, action) => {
        state.updating = false;
        state.error = action.payload || "Failed to move folder";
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

        const deletedFolderId = action.payload;

        // Remove from root/sidebar
        state.folders = state.folders.filter(
          (folder) => folder.id !== deletedFolderId,
        );

        // Remove from current children
        state.currentFolderChildren = state.currentFolderChildren.filter(
          (folder) => folder.id !== deletedFolderId,
        );

        // Remove from breadcrumb
        state.breadcrumb = state.breadcrumb.filter(
          (folder) => folder.id !== deletedFolderId,
        );

        // If active folder was deleted, return to root
        if (state.activeFolderId === deletedFolderId) {
          state.activeFolderId = null;
          state.currentFolderChildren = [];
          state.breadcrumb = [];
        }
      })

      .addCase(deleteFolder.rejected, (state, action) => {
        state.deleting = false;
        state.error = action.payload || "Failed to delete folder";
      });
  },
});

// ---------------------------------------------------------
// ACTIONS
// ---------------------------------------------------------

export const { setActiveFolder, clearFolderError, resetFolders } =
  folderSlice.actions;

// ---------------------------------------------------------
// REDUCER
// ---------------------------------------------------------

export default folderSlice.reducer;
