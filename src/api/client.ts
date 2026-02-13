import axios, { AxiosInstance, AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { config } from '../config';

const TOKEN_KEY = 'auth_token';
const SERVER_URL_KEY = 'server_url';

let apiClient: AxiosInstance | null = null;

export const getStoredToken = async (): Promise<string | null> => {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch (error) {
    console.warn('Failed to get stored token:', error);
    return null;
  }
};

export const setStoredToken = async (token: string): Promise<void> => {
  try {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  } catch (error) {
    console.warn('Failed to set stored token:', error);
  }
};

export const removeStoredToken = async (): Promise<void> => {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch (error) {
    console.warn('Failed to remove stored token:', error);
  }
};

export const getServerUrl = async (): Promise<string> => {
  try {
    // First check if user has set a custom URL
    const customUrl = await SecureStore.getItemAsync(SERVER_URL_KEY);
    if (customUrl) {
      return customUrl;
    }
    // Fall back to env config
    return config.apiUrl;
  } catch (error) {
    console.warn('Failed to get server URL:', error);
    return config.apiUrl;
  }
};

export const setServerUrl = async (url: string): Promise<void> => {
  try {
    await SecureStore.setItemAsync(SERVER_URL_KEY, url);
    apiClient = null; // Reset client to pick up new URL
  } catch (error) {
    console.warn('Failed to set server URL:', error);
  }
};

export const createApiClient = async (): Promise<AxiosInstance> => {
  if (apiClient) return apiClient;

  const baseURL = await getServerUrl();
  const token = await getStoredToken();

  apiClient = axios.create({
    baseURL: `${baseURL}/api`,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    },
  });

  apiClient.interceptors.request.use(
    async (config) => {
      const token = await getStoredToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  apiClient.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      if (error.response?.status === 401) {
        removeStoredToken();
      }
      return Promise.reject(error);
    }
  );

  return apiClient;
};

export const resetApiClient = (): void => {
  apiClient = null;
};
