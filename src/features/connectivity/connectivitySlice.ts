import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { NetworkSnapshot } from '../../services';

export interface ConnectivityState {
  readonly isConnected: boolean;
  readonly isInternetReachable: boolean | null;
  readonly isOnline: boolean;
  /** True once the initial NetInfo snapshot has been checked. */
  readonly initialized: boolean;
  /** True if the app transitioned offline at least once during this session. */
  readonly wasOffline: boolean;
  /** Drives the Figma `Discover · Back online` banner when connectivity returns. */
  readonly showBackOnlineBanner: boolean;
  readonly lastChangedAt: string | null;
}

const initialState: ConnectivityState = {
  isConnected: true,
  isInternetReachable: null,
  isOnline: true,
  initialized: false,
  wasOffline: false,
  showBackOnlineBanner: false,
  lastChangedAt: null,
};

const connectivitySlice = createSlice({
  name: 'connectivity',
  initialState,
  reducers: {
    setNetworkSnapshot(state, action: PayloadAction<NetworkSnapshot>) {
      const prevOnline = state.isOnline;
      const next = action.payload;

      state.isConnected = next.isConnected;
      state.isInternetReachable = next.isInternetReachable;
      state.isOnline = next.isOnline;
      state.initialized = true;
      state.lastChangedAt = new Date().toISOString();

      if (!next.isOnline) {
        state.wasOffline = true;
        state.showBackOnlineBanner = false;
      } else if (!prevOnline && next.isOnline) {
        state.showBackOnlineBanner = true;
      }
    },
    dismissBackOnlineBanner(state) {
      state.showBackOnlineBanner = false;
    },
  },
});

export const { dismissBackOnlineBanner, setNetworkSnapshot } =
  connectivitySlice.actions;
export const connectivityReducer = connectivitySlice.reducer;
