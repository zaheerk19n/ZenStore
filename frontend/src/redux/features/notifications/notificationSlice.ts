import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type {
  Notification,
  NotificationState,
} from "./notificationTypes";

const initialState: NotificationState = {
  notifications: [],
};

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
});

export const {
  addNotification,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  removeNotification,
  clearNotifications,
} = notificationSlice.actions;

export default notificationSlice.reducer;