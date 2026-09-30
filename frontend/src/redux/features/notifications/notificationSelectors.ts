import type { RootState } from "../../store";

export const selectNotifications = (
  state: RootState,
) => state.notifications.notifications;

export const selectUnreadNotifications = (
  state: RootState,
) =>
  state.notifications.notifications.filter(
    (notification) => !notification.isRead,
  );

export const selectUnreadNotificationCount = (
  state: RootState,
) =>
  state.notifications.notifications.filter(
    (notification) => !notification.isRead,
  ).length;