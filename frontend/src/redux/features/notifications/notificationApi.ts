import { api } from "../../../services/api";
import type { Notification } from "./notificationTypes";

export const getNotificationsApi = async (): Promise<Notification[]> => {
  const response = await api.get<Notification[]>("/api/notifications");
  return response.data;
};

export const markNotificationAsReadApi = async (
  notificationId: string,
): Promise<Notification> => {
  const response = await api.patch<Notification>(
    `/api/notifications/${notificationId}/read`,
  );

  return response.data;
};

export const markAllNotificationsAsReadApi = async (): Promise<void> => {
  await api.post("/api/notifications/read-all");
};