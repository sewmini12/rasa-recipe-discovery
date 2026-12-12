import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';

export interface NetworkSnapshot {
  readonly isConnected: boolean;
  readonly isInternetReachable: boolean | null;
  /**
   * Derived online flag: true when connected and internet reachability is not
   * explicitly false (treats `null` during initial probe as optimistically online
   * when `isConnected` is true).
   */
  readonly isOnline: boolean;
}

const toSnapshot = (state: NetInfoState): NetworkSnapshot => {
  const isConnected = Boolean(state.isConnected);
  const isInternetReachable = state.isInternetReachable;
  const isOnline = isConnected && isInternetReachable !== false;

  return {
    isConnected,
    isInternetReachable,
    isOnline,
  };
};

/**
 * Network connectivity monitor backed by `@react-native-community/netinfo`.
 */
export const networkMonitor = {
  /** Fetches the current connectivity snapshot once. */
  async getSnapshot(): Promise<NetworkSnapshot> {
    try {
      const state = await NetInfo.fetch();
      return toSnapshot(state);
    } catch {
      return {
        isConnected: false,
        isInternetReachable: false,
        isOnline: false,
      };
    }
  },

  /** Subscribes to live connectivity changes. Returns an unsubscribe callback. */
  subscribe(listener: (snapshot: NetworkSnapshot) => void): () => void {
    return NetInfo.addEventListener((state) => {
      listener(toSnapshot(state));
    });
  },
} as const;
