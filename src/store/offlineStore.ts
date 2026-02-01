import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PendingTransit, RecordTransitRequest } from '../types';
import { recordTransit } from '../api/transit';

const PENDING_KEY = 'pending_transits';

interface OfflineState {
  pendingTransits: PendingTransit[];
  isSyncing: boolean;
  loadPending: () => Promise<void>;
  addPending: (transit: RecordTransitRequest, studentName?: string, guardianName?: string) => Promise<void>;
  removePending: (id: string) => Promise<void>;
  syncPending: () => Promise<{ success: number; failed: number }>;
  clearAll: () => Promise<void>;
}

export const useOfflineStore = create<OfflineState>((set, get) => ({
  pendingTransits: [],
  isSyncing: false,

  loadPending: async () => {
    try {
      const data = await AsyncStorage.getItem(PENDING_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          set({ pendingTransits: parsed });
        }
      }
    } catch (error) {
      console.warn('Failed to load pending transits:', error);
      set({ pendingTransits: [] });
    }
  },

  addPending: async (transit: RecordTransitRequest, studentName?: string, guardianName?: string) => {
    const pending: PendingTransit = {
      ...transit,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      studentName,
      guardianName,
    };

    const newPending = [...get().pendingTransits, pending];
    set({ pendingTransits: newPending });
    await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(newPending));
  },

  removePending: async (id: string) => {
    const newPending = get().pendingTransits.filter((p) => p.id !== id);
    set({ pendingTransits: newPending });
    await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(newPending));
  },

  syncPending: async () => {
    const { pendingTransits, removePending } = get();
    if (pendingTransits.length === 0) return { success: 0, failed: 0 };

    set({ isSyncing: true });

    let success = 0;
    let failed = 0;

    for (const pending of pendingTransits) {
      try {
        const { id, timestamp, studentName, guardianName, ...transitData } = pending;
        await recordTransit(transitData);
        await removePending(pending.id);
        success++;
      } catch (error) {
        failed++;
      }
    }

    set({ isSyncing: false });
    return { success, failed };
  },

  clearAll: async () => {
    set({ pendingTransits: [] });
    await AsyncStorage.removeItem(PENDING_KEY);
  },
}));
