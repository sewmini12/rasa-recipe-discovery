import { createSlice } from '@reduxjs/toolkit';
import type {
  DummyJsonRegisterResponse,
  LoadingStatus,
  User,
} from '../../types';
import {
  loginUser,
  logoutUser,
  refreshAuthSession,
  registerUser,
  restoreSession,
} from './authThunks';

export interface AuthState {
  readonly user: User | null;
  readonly isAuthenticated: boolean;
  readonly isRestoring: boolean;
  readonly loginStatus: LoadingStatus;
  readonly registerStatus: LoadingStatus;
  readonly lastRegisteredUser: DummyJsonRegisterResponse | null;
  readonly error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isRestoring: true,
  loginStatus: 'idle',
  registerStatus: 'idle',
  lastRegisteredUser: null,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    resetRegisterState(state) {
      state.registerStatus = 'idle';
      state.lastRegisteredUser = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // --- Login ---
    builder
      .addCase(loginUser.pending, (state) => {
        state.loginStatus = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loginStatus = 'succeeded';
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loginStatus = 'failed';
        state.error = action.payload ?? 'Login failed.';
      });

    // --- Simulated Registration (Option A: does NOT authenticate) ---
    builder
      .addCase(registerUser.pending, (state) => {
        state.registerStatus = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.registerStatus = 'succeeded';
        state.lastRegisteredUser = action.payload;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.registerStatus = 'failed';
        state.error = action.payload ?? 'Registration failed.';
      });

    // --- Restore Session ---
    builder
      .addCase(restoreSession.pending, (state) => {
        state.isRestoring = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.isRestoring = false;
        state.user = action.payload;
        state.isAuthenticated = action.payload !== null;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.isRestoring = false;
        state.user = null;
        state.isAuthenticated = false;
      });

    // --- Refresh Session ---
    builder
      .addCase(refreshAuthSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(refreshAuthSession.rejected, (state, action) => {
        state.user = null;
        state.isAuthenticated = false;
        state.error = action.payload ?? 'Session expired.';
      });

    // --- Logout ---
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.loginStatus = 'idle';
      state.error = null;
    });
  },
});

export const { clearAuthError, resetRegisterState } = authSlice.actions;
export const authReducer = authSlice.reducer;
