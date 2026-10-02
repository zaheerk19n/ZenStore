import { configureStore } from "@reduxjs/toolkit";
import notificationReducer from "./features/notifications/notificationSlice";

import authReducer from "./features/auth/authSlice";
import folderReducer from "./features/folders/folderSlice";
import documentReducer from "./features/documents/documentSlice";
import documentVersionReducer from "./features/documentVersions/documentVersionSlice";
import documentSharingReducer from "./features/documentSharing/documentSharingSlice";
import toastReducer from "./features/toast/toastSlice";
import loadingReducer from "./features/loading/loadingSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    folders: folderReducer,
    documents: documentReducer,
    documentVersions: documentVersionReducer,
    documentSharing: documentSharingReducer,
    toast: toastReducer,
    notifications: notificationReducer,
    loading: loadingReducer,
  },
});

export type RootState =
  ReturnType<typeof store.getState>;

export type AppDispatch =
  typeof store.dispatch;

