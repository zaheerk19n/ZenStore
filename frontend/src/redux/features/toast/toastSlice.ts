import {
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import type {
  Toast,
  ToastType,
} from "../../../components/ui/toastTypes";

interface ToastState {
  toasts: Toast[];
}

const initialState: ToastState = {
  toasts: [],
};

interface ShowToastPayload {
  type: ToastType;
  message: string;
  duration?: number;
}

const toastSlice = createSlice({
  name: "toast",
  initialState,

  reducers: {
    showToast: (
      state,
      action: PayloadAction<ShowToastPayload>
    ) => {
      const id = crypto.randomUUID();

      state.toasts.push({
        id,
        type: action.payload.type,
        message: action.payload.message,
        duration: action.payload.duration ?? 4000,
      });
    },

    removeToast: (
      state,
      action: PayloadAction<string>
    ) => {
      state.toasts = state.toasts.filter(
        (toast) => toast.id !== action.payload
      );
    },

    clearToasts: (state) => {
      state.toasts = [];
    },
  },
});

export const {
  showToast,
  removeToast,
  clearToasts,
} = toastSlice.actions;

export default toastSlice.reducer;