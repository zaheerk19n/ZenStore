export type NotificationType =
  | "AI_ANALYSIS_COMPLETED"
  | "AI_ANALYSIS_FAILED"
  | "DOCUMENT_SHARED"
  | "SYSTEM";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  documentId?: string;
}

export interface NotificationState {
  notifications: Notification[];
}