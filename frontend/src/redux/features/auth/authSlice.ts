import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import axios from "axios";

import type {
  AuthResponse,
  AuthState,
  LoginRequest,
  RegisterRequest,
} from "./authTypes";

import {
  loginApi,
  registerApi,
  refreshApi,
  logoutApi,
} from "./authApi";

const initialState: AuthState = {
  accessToken: null,
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  error: null,
};

// ---------------------------------------------------------
// ERROR MESSAGE
// ---------------------------------------------------------

const getErrorMessage = (
  error: unknown
): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    if (
      data &&
      typeof data === "object" &&
      "message" in data &&
      typeof data.message === "string"
    ) {
      return data.message;
    }

    if (
      data &&
      typeof data === "object" &&
      "error" in data &&
      typeof data.error === "string"
    ) {
      return data.error;
    }

    if (error.response?.status === 401) {
      return "Invalid email or password.";
    }

    if (error.response?.status === 409) {
      return "An account with this email already exists.";
    }
  }

  return "Something went wrong. Please try again.";
};

// ---------------------------------------------------------
// LOGIN
// ---------------------------------------------------------

export const login = createAsyncThunk<
  AuthResponse,
  LoginRequest,
  { rejectValue: string }
>(
  "auth/login",
  async (credentials, thunkAPI) => {
    try {
      return await loginApi(credentials);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error)
      );
    }
  }
);

// ---------------------------------------------------------
// REGISTER
// ---------------------------------------------------------

export const register = createAsyncThunk<
  AuthResponse,
  RegisterRequest,
  { rejectValue: string }
>(
  "auth/register",
  async (data, thunkAPI) => {
    try {
      return await registerApi(data);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error)
      );
    }
  }
);

// ---------------------------------------------------------
// INITIALIZE AUTH
// ---------------------------------------------------------

export const initializeAuth = createAsyncThunk<
  AuthResponse | null
>(
  "auth/initializeAuth",
  async () => {
    try {
      return await refreshApi();
    } catch {
      return null;
    }
  }
);

// ---------------------------------------------------------
// LOGOUT
// ---------------------------------------------------------

export const logout = createAsyncThunk(
  "auth/logout",
  async () => {
    try {
      await logoutApi();
    } catch {
      // Local auth state is cleared even if
      // the server request fails.
    }
  }
);

// ---------------------------------------------------------
// SLICE
// ---------------------------------------------------------

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<AuthResponse>
    ) => {
      state.accessToken =
        action.payload.accessToken;

      state.user = action.payload.user;

      state.isAuthenticated = true;

      state.error = null;
    },

    setAccessToken: (
      state,
      action: PayloadAction<string>
    ) => {
      state.accessToken = action.payload;
    },

    clearAuth: (state) => {
      state.accessToken = null;
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
    },

    clearAuthError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    // -------------------------------------------------------
    // LOGIN
    // -------------------------------------------------------

    builder
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })

      .addCase(
        login.fulfilled,
        (state, action) => {
          state.isLoading = false;

          state.accessToken =
            action.payload.accessToken;

          state.user = action.payload.user;

          state.isAuthenticated = true;

          state.error = null;
        }
      )

      .addCase(
        login.rejected,
        (state, action) => {
          state.isLoading = false;

          state.isAuthenticated = false;

          state.error =
            action.payload ??
            "Invalid email or password.";
        }
      );

    // -------------------------------------------------------
    // REGISTER
    // -------------------------------------------------------

    builder
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })

      .addCase(
        register.fulfilled,
        (state, action) => {
          state.isLoading = false;

          state.accessToken =
            action.payload.accessToken;

          state.user = action.payload.user;

          state.isAuthenticated = true;

          state.error = null;
        }
      )

      .addCase(
        register.rejected,
        (state, action) => {
          state.isLoading = false;

          state.isAuthenticated = false;

          state.error =
            action.payload ??
            "Unable to create your account.";
        }
      );

    // -------------------------------------------------------
    // INITIALIZE
    // -------------------------------------------------------

    builder
      .addCase(
        initializeAuth.pending,
        (state) => {
          state.isLoading = true;
        }
      )

      .addCase(
        initializeAuth.fulfilled,
        (state, action) => {
          state.isLoading = false;
          state.isInitialized = true;

          if (action.payload) {
            state.accessToken =
              action.payload.accessToken;

            state.user = action.payload.user;

            state.isAuthenticated = true;
          } else {
            state.accessToken = null;
            state.user = null;
            state.isAuthenticated = false;
          }
        }
      )

      .addCase(
        initializeAuth.rejected,
        (state) => {
          state.isLoading = false;
          state.isInitialized = true;

          state.accessToken = null;
          state.user = null;
          state.isAuthenticated = false;
        }
      );

    // -------------------------------------------------------
    // LOGOUT
    // -------------------------------------------------------

    builder
      .addCase(logout.pending, (state) => {
        state.isLoading = true;
      })

      .addCase(logout.fulfilled, (state) => {
        state.isLoading = false;

        state.accessToken = null;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      })

      .addCase(logout.rejected, (state) => {
        state.isLoading = false;

        state.accessToken = null;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const {
  setCredentials,
  setAccessToken,
  clearAuth,
  clearAuthError,
} = authSlice.actions;

export default authSlice.reducer;