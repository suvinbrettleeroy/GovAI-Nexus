/**
 * GovAI Nexus Mobile – Network connectivity hook
 * Uses Expo Network to detect online/offline state.
 */
import { useEffect, useState } from 'react';
import * as Network from 'expo-network';

export function useNetwork() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function checkInitial() {
      try {
        const state = await Network.getNetworkStateAsync();
        if (mounted) setIsOnline(state.isConnected ?? true);
      } catch {
        // Default to online if check fails
      }
    }

    checkInitial();

    // Poll every 10 seconds as a fallback
    const interval = setInterval(async () => {
      try {
        const state = await Network.getNetworkStateAsync();
        if (mounted) setIsOnline(state.isConnected ?? true);
      } catch {}
    }, 10000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  return { isOnline };
}
