import { createApiClient, setStoredToken, removeStoredToken, resetApiClient } from './client';
import { User, School, ApiResponse, RegisterSchoolRequest, RegisterSchoolResponse } from '../types';

interface LoginResponse {
  user: User;
  school: School;
  token: string;
}

interface SchoolLookupResponse {
  id: number;
  name: string;
  code: string;
  logo_url: string | null;
}

export const lookupSchool = async (code: string): Promise<SchoolLookupResponse | null> => {
  try {
    const client = await createApiClient();
    const response = await client.get<ApiResponse<SchoolLookupResponse>>('/schools/lookup', {
      params: { code },
    });

    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return null;
  } catch {
    return null;
  }
};

export const login = async (
  schoolCode: string,
  email: string,
  password: string,
  deviceName?: string
): Promise<LoginResponse> => {
  const client = await createApiClient();
  const response = await client.post<ApiResponse<LoginResponse>>('/auth/login', {
    school_code: schoolCode,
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

export const registerSchool = async (data: RegisterSchoolRequest): Promise<RegisterSchoolResponse> => {
  const client = await createApiClient();
  const response = await client.post<ApiResponse<RegisterSchoolResponse>>('/auth/register', data);

  if (response.data.success && response.data.data) {
    await setStoredToken(response.data.data.token);
    resetApiClient();
    return response.data.data;
  }

  throw new Error(response.data.message || 'Registration failed');
};
