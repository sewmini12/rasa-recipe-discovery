import type { RootState } from '../../store';

export const selectConnectivityState = (state: RootState) => state.connectivity;
export const selectIsOnline = (state: RootState) => state.connectivity.isOnline;
export const selectIsOffline = (state: RootState) =>
  !state.connectivity.isOnline;
export const selectShowBackOnlineBanner = (state: RootState) =>
  state.connectivity.showBackOnlineBanner;
export const selectConnectivityInitialized = (state: RootState) =>
  state.connectivity.initialized;
