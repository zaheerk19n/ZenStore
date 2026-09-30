import { api } from "./api";

export interface UserStorageStats {
  usedBytes: number;
  quotaBytes: number;
  usagePercentage: number;
  fileCount: number;
}

export interface UserStorageDetail {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  usedBytes: number;
  fileCount: number;
  usagePercentage: number;
}

export interface AdminStorageStats {
  platformQuotaBytes: number;
  totalUsedBytes: number;
  freeAvailableBytes: number;
  platformUsagePercentage: number;
  totalRegisteredUsers: number;
  maxUsersCap: number;
  freeUserSlots: number;
  users: UserStorageDetail[];
}

export const fetchUserStorageStats = async (): Promise<UserStorageStats> => {
  const response = await api.get<UserStorageStats>("/api/users/me/storage");
  return response.data;
};

export const deleteUserAccount = async (): Promise<void> => {
  await api.delete("/api/users/me");
};

export const fetchAdminStorageStats = async (): Promise<AdminStorageStats> => {
  const response = await api.get<AdminStorageStats>("/api/admin/storage-stats");
  return response.data;
};
