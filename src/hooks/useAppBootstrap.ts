import { useEffect, useRef } from 'react';
import { restoreSession } from '../features/auth';
import {
  startNetworkMonitoring,
  stopNetworkMonitoring,
} from '../features/connectivity';
import { hydrateFavourites } from '../features/favourites';
import { hydrateRecipeCache } from '../features/recipes';
import { useAppDispatch } from '../store/hooks';

/**
 * Orchestrates one-time application startup initialization:
 * 1. Initializes network status & starts the centralized singleton NetInfo listener.
 * 2. Restores the authenticated session from Expo SecureStore.
 * 3. Hydrates cached recipe list & opened recipe details from AsyncStorage.
 * 4. Hydrates saved favourite recipes from AsyncStorage.
 *
 * Offline-first guarantee: Cache & favourite hydration run in parallel and never
 * block on network availability. Cleans up the NetInfo listener on unmount.
 */
export function useAppBootstrap(): void {
  const dispatch = useAppDispatch();
  const hasInitializedRef = useRef(false);

  useEffect(() => {
    if (hasInitializedRef.current) {
      return;
    }
    hasInitializedRef.current = true;

    void dispatch(startNetworkMonitoring());
    void dispatch(restoreSession());
    void dispatch(hydrateRecipeCache());
    void dispatch(hydrateFavourites());

    return () => {
      stopNetworkMonitoring();
      hasInitializedRef.current = false;
    };
  }, [dispatch]);
}
