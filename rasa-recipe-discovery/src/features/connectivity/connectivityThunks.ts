import { createAsyncThunk } from '@reduxjs/toolkit';
import { networkMonitor, type NetworkSnapshot } from '../../services';
import type { AppDispatch, RootState } from '../../store';
import { loadDiscoverRecipes } from '../recipes';
import { setNetworkSnapshot } from './connectivitySlice';

/**
 * Module-level guard ensuring only ONE NetInfo listener is active at any time.
 */
let activeUnsubscribe: (() => void) | null = null;

/** Fetches the initial NetInfo snapshot once and updates `connectivitySlice`. */
export const checkInitialConnectivity = createAsyncThunk<
  NetworkSnapshot,
  void,
  { dispatch: AppDispatch }
>('connectivity/checkInitial', async (_, { dispatch }) => {
  const snapshot = await networkMonitor.getSnapshot();
  dispatch(setNetworkSnapshot(snapshot));
  return snapshot;
});

/**
 * Starts centralized network monitoring via NetInfo.
 *
 * Responsibilities:
 * 1. Prevents duplicate listeners via `activeUnsubscribe`.
 * 2. Performs initial connectivity check.
 * 3. Detects offline -> online reconnection and triggers a single silent
 *    `loadDiscoverRecipes({ silent: true })` refresh (only when authenticated)
 *    so cached recipes refresh without interrupting active cooking.
 */
export const startNetworkMonitoring = createAsyncThunk<
  void,
  void,
  { dispatch: AppDispatch; state: RootState }
>('connectivity/startMonitoring', async (_, { dispatch, getState }) => {
  if (activeUnsubscribe !== null) {
    return;
  }

  const initialSnapshot = await networkMonitor.getSnapshot();
  dispatch(setNetworkSnapshot(initialSnapshot));

  activeUnsubscribe = networkMonitor.subscribe((snapshot) => {
    const prevOnline = getState().connectivity.isOnline;
    dispatch(setNetworkSnapshot(snapshot));

    const reconnected = !prevOnline && snapshot.isOnline;
    if (reconnected && getState().auth.isAuthenticated) {
      void dispatch(loadDiscoverRecipes({ silent: true }));
    }
  });
});

/** Unsubscribes the active NetInfo listener cleanly. */
export const stopNetworkMonitoring = (): void => {
  if (activeUnsubscribe !== null) {
    activeUnsubscribe();
    activeUnsubscribe = null;
  }
};
