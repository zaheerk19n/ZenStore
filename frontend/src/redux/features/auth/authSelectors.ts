import type { RootState } from "../../store";

export const selectAuth =
  (state: RootState) => state.auth;

export const selectAccessToken =
  (state: RootState) => state.auth.accessToken;

export const selectUser =
  (state: RootState) => state.auth.user;

export const selectIsAuthenticated =
  (state: RootState) =>
    state.auth.isAuthenticated;

export const selectAuthLoading =
  (state: RootState) =>
    state.auth.isLoading;

export const selectAuthInitialized =
  (state: RootState) =>
    state.auth.isInitialized;

export const selectAuthError =
  (state: RootState) =>
    state.auth.error;