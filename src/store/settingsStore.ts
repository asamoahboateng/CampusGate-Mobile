import { create } from 'zustand';
import { getServerUrl, setServerUrl as saveServerUrl } from '../api/client';

interface SettingsState {
  serverUrl: string;
  isLoading: boolean;
  loadSettings: () => Promise<void>;
  setServerUrl: (url: string) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  serverUrl: 'http://localhost:8000',
  isLoading: true,

  loadSettings: async () => {
    try {
      const url = await getServerUrl();
      set({ serverUrl: url, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  setServerUrl: async (url: string) => {
    await saveServerUrl(url);
    set({ serverUrl: url });
  },
}));
