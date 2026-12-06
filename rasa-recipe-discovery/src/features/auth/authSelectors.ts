import type { RootState } from '../../store';

export const selectAuthState = (state: RootState) => state.auth;
export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectIsAuthenticated = (state: RootState) =>
  state.auth.isAuthenticated;
export const selectIsRestoringSession = (state: RootState) =>
  state.auth.isRestoring;
export const selectLoginStatus = (state: RootState) => state.auth.loginStatus;
export const selectRegisterStatus = (state: RootState) =>
  state.auth.registerStatus;
export const selectLastRegisteredUser = (state: RootState) =>
  state.auth.lastRegisteredUser;
export const selectAuthError = (state: RootState) => state.auth.error;
