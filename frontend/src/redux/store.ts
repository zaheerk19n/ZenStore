import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./features/auth/authSlice";
import folderReducer from "./features/folders/folderSlice";
import documentReducer from "./features/documents/documentSlice";
import documentVersionReducer from "./features/documentVersions/documentVersionSlice";
import toastReducer from "./features/toast/toastSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    folders: folderReducer,
    documents: documentReducer,
    documentVersions: documentVersionReducer,
    toast: toastReducer,
  },
});

export type RootState =
  ReturnType<typeof store.getState>;

export type AppDispatch =
  typeof store.dispatch;

