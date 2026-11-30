/**
 * GovAI Nexus Mobile – Auth Store (Zustand + Expo SecureStore)
 * Persists JWT access token securely; never in AsyncStorage.
 */
import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'govai_access_token';
const USER_KEY = 'govai_user_profile';

interface UserProfile {
  id: string;
  email: string;
  user_type: string;
  preferred_language: 'en' | 'ta';
}

interface AuthState {
  token: string | null;
  user: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setAuth: (token: string, user: UserProfile) => Promise<void>;
  restoreAuth: () => Promise<void>;
  clearAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isLoading: true,
  isAuthenticated: false,

  setAuth: async (token, user) => {
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
    } catch (e) {
      console.warn('[AuthStore] Failed to persist token:', e);
    }
    set({ token, user, isAuthenticated: true, isLoading: false });
  },

  restoreAuth: async () => {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      const userRaw = await SecureStore.getItemAsync(USER_KEY);
      if (token && userRaw) {
        set({ token, user: JSON.parse(userRaw), isAuthenticated: true, isLoading: false });
        return;
      }
    } catch (e) {
      console.warn('[AuthStore] Session restore failed:', e);
    }
    set({ token: null, user: null, isAuthenticated: false, isLoading: false });
  },

  clearAuth: async () => {
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_KEY);
    } catch (e) {
      console.warn('[AuthStore] Failed to clear token:', e);
    }
    set({ token: null, user: null, isAuthenticated: false });
  },
}));
