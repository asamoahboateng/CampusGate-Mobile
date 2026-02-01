import { createApiClient, setStoredToken, removeStoredToken, resetApiClient } from './client';
import { User, ApiResponse } from '../types';

interface LoginResponse {
  user: User;
  token: string;
}

export const login = async (email: string, password: string, deviceName?: string): Promise<LoginResponse> => {
  const client = await createApiClient();
  const response = await client.post<ApiResponse<LoginResponse>>('/auth/login', {
    email,
    password,
    device_name: deviceName,
  });

  if (response.data.success && response.data.data) {
    await setStoredToken(response.data.data.token);
    resetApiClient();
    return response.data.data;
  }

  throw new Error(response.data.message || 'Login failed');
};

export const logout = async (): Promise<void> => {
  try {
    const client = await createApiClient();
    await client.post('/auth/logout');
  } catch (error) {
    // Continue with logout even if API call fails
  } finally {
    await removeStoredToken();
    resetApiClient();
  }
};

export const getCurrentUser = async (): Promise<User> => {
  const client = await createApiClient();
  const response = await client.get<ApiResponse<User>>('/auth/user');

  if (response.data.success && response.data.data) {
    return response.data.data;
  }

  throw new Error('Failed to get user');
};
