import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";

import { store } from "../redux/store";

import {
  clearAuth,
  setCredentials,
} from "../redux/features/auth/authSlice";

import {
  startLoading,
  stopLoading,
} from "../redux/features/loading/loadingSlice";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
});

// ---------------------------------------------------------
// REQUEST INTERCEPTOR
// ---------------------------------------------------------

api.interceptors.request.use(
  (config) => {
    const accessToken = store.getState().auth.accessToken;

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    const requestUrl = config.url ?? "";

    // Refresh is a silent background request.
    // All other API requests show the global loader.
    if (!requestUrl.includes("/api/auth/refresh")) {
      store.dispatch(startLoading());
    }

    return config;
  },

  (error) => {
    store.dispatch(stopLoading());

    return Promise.reject(error);
  }
);

// ---------------------------------------------------------
// TOKEN REFRESH STATE
// ---------------------------------------------------------

let refreshPromise: Promise<string> | null = null;

// ---------------------------------------------------------
// RESPONSE INTERCEPTOR
// ---------------------------------------------------------

api.interceptors.response.use(
  (response) => {
    const requestUrl = response.config.url ?? "";

    // Don't stop the loader for refresh because
    // refresh itself never started the loader.
    if (!requestUrl.includes("/api/auth/refresh")) {
      store.dispatch(stopLoading());
    }

    return response;
  },

  async (error: AxiosError) => {
    const originalRequest =
      error.config as
        | (InternalAxiosRequestConfig & {
            _retry?: boolean;
          })
        | undefined;

    // -----------------------------------------------------
    // No request config or not a 401
    // -----------------------------------------------------

    if (
      !originalRequest ||
      error.response?.status !== 401
    ) {
      store.dispatch(stopLoading());

      return Promise.reject(error);
    }

    // -----------------------------------------------------
    // Never retry the same request twice
    // -----------------------------------------------------

    if (originalRequest._retry) {
      store.dispatch(stopLoading());

      return Promise.reject(error);
    }

    // -----------------------------------------------------
    // Don't refresh authentication endpoints
    // -----------------------------------------------------

    const requestUrl = originalRequest.url ?? "";

    if (
      requestUrl.includes("/api/auth/login") ||
      requestUrl.includes("/api/auth/register") ||
      requestUrl.includes("/api/auth/refresh") ||
      requestUrl.includes("/api/auth/logout")
    ) {
      store.dispatch(stopLoading());

      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // ---------------------------------------------------
      // Reuse an existing refresh request if one is running
      // ---------------------------------------------------

      if (!refreshPromise) {
        refreshPromise = axios
          .post(
            `${import.meta.env.VITE_API_BASE_URL}/api/auth/refresh`,
            {},
            {
              withCredentials: true,
            }
          )
          .then((response) => {
            const authResponse = response.data;

            store.dispatch(
              setCredentials(authResponse)
            );

            return authResponse.accessToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newAccessToken = await refreshPromise;

      // ---------------------------------------------------
      // Retry original request with new token
      // ---------------------------------------------------

      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      // ---------------------------------------------------
      // Refresh token is invalid/expired
      // ---------------------------------------------------

      store.dispatch(clearAuth());
      store.dispatch(stopLoading());

      return Promise.reject(refreshError);
    }
  }
);