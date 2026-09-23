import { api } from "../../../services/api";
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
} from "./authTypes";

export const loginApi = async (
  credentials: LoginRequest
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    "/api/auth/login",
    credentials
  );

  return response.data;
};

export const registerApi = async (
  data: RegisterRequest
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    "/api/auth/register",
    data
  );

  return response.data;
};

export const refreshApi = async (): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    "/api/auth/refresh"
  );

  return response.data;
};

export const logoutApi = async (): Promise<void> => {
  await api.post("/api/auth/logout");
};

export const getMeApi = async (): Promise<User> => {
  const response = await api.get<User>("/api/users/me");

  return response.data;
};