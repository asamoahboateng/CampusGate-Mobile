import { create } from 'zustand';
import { getServerUrl, setServerUrl as saveServerUrl } from '../api/client';
import { config } from '../config';

interface SettingsState {
  serverUrl: string;
  isLoading: boolean;
  loadSettings: () => Promise<void>;
  setServerUrl: (url: string) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  serverUrl: config.apiUrl,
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
