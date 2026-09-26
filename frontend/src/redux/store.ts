import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./features/auth/authSlice";
import folderReducer from "./features/folders/folderSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    folders: folderReducer,
  },
});

export type RootState =
  ReturnType<typeof store.getState>;

export type AppDispatch =
  typeof store.dispatch;