import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import {
  getNotificationsApi,
  markNotificationAsReadApi,
  markAllNotificationsAsReadApi,
} from "./notificationApi";

import type {
  Notification,
  NotificationState,
} from "./notificationTypes";

const initialState: NotificationState = {
  notifications: [],
};

export const fetchNotifications = createAsyncThunk(
  "notifications/fetchNotifications",
  async () => {
    return await getNotificationsApi();
  },
);

export const markNotificationAsReadAsync = createAsyncThunk(
  "notifications/markNotificationAsRead",
  async (notificationId: string) => {
    return await markNotificationAsReadApi(notificationId);
  },
);

export const markAllNotificationsAsReadAsync = createAsyncThunk(
  "notifications/markAllNotificationsAsRead",
  async () => {
    await markAllNotificationsAsReadApi();
  },
);

const notificationSlice = createSlice({
  name: "notifications",
  initialState,

  reducers: {
    addNotification: (
      state,
      action: PayloadAction<Notification>,
    ) => {
      state.notifications.unshift(action.payload);
    },

    markNotificationAsRead: (
      state,
      action: PayloadAction<string>,
    ) => {
      const notification = state.notifications.find(
        (item) => item.id === action.payload,
      );

      if (notification) {
        notification.isRead = true;
      }
    },

    markAllNotificationsAsRead: (state) => {
      state.notifications.forEach(
        (notification) => {
          notification.isRead = true;
        },
      );
    },

    removeNotification: (
      state,
      action: PayloadAction<string>,
    ) => {
      state.notifications =
        state.notifications.filter(
          (notification) =>
            notification.id !== action.payload,
        );
    },

    clearNotifications: (state) => {
      state.notifications = [];
    },
  },

  extraReducers: (builder) => {
    builder

      .addCase(
        fetchNotifications.fulfilled,
        (state, action) => {
          state.notifications = action.payload;
        },
      )

      .addCase(
        markNotificationAsReadAsync.fulfilled,
        (state, action) => {
          const index = state.notifications.findIndex(
            (notification) =>
              notification.id === action.payload.id,
          );

          if (index !== -1) {
            state.notifications[index] =
              action.payload;
          }
        },
      )

      .addCase(
        markAllNotificationsAsReadAsync.fulfilled,
        (state) => {
          state.notifications.forEach(
            (notification) => {
              notification.isRead = true;
            },
          );
        },
      );
  },
});

export const {
  addNotification,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  removeNotification,
  clearNotifications,
} = notificationSlice.actions;

export default notificationSlice.reducer;