import { createApiClient } from './client';
import {
  ApiResponse,
  VerifyCodeResponse,
  TransitLog,
  TodayStats,
  RecordTransitRequest,
  Student,
  Guardian,
} from '../types';

export const verifyCode = async (code: string): Promise<VerifyCodeResponse> => {
  const client = await createApiClient();
  const response = await client.post<VerifyCodeResponse>('/transit/verify-code', { code });
  return response.data;
};

export const recordTransit = async (data: RecordTransitRequest): Promise<{ transit_log: TransitLog }> => {
  const client = await createApiClient();
  const response = await client.post<ApiResponse<{ transit_log: TransitLog }>>('/transit/record', data);

  if (response.data.success && response.data.data) {
    return response.data.data;
  }

  throw new Error(response.data.message || 'Failed to record transit');
};

interface TodayResponse {
  stats: TodayStats;
  logs: TransitLog[];
}

export const getTodayData = async (): Promise<TodayResponse> => {
  const client = await createApiClient();
  const response = await client.get<ApiResponse<TodayResponse>>('/transit/today');

  if (response.data.success && response.data.data) {
    return response.data.data;
  }

  throw new Error('Failed to get today data');
};

export const searchStudents = async (query: string): Promise<Student[]> => {
  const client = await createApiClient();
  const response = await client.get<ApiResponse<Student[]>>('/students/search', {
    params: { q: query },
  });

  if (response.data.success && response.data.data) {
    return response.data.data;
  }

  return [];
};

export const searchGuardians = async (query: string): Promise<Guardian[]> => {
  const client = await createApiClient();
  const response = await client.get<ApiResponse<Guardian[]>>('/guardians/search', {
    params: { q: query },
  });

  if (response.data.success && response.data.data) {
    return response.data.data;
  }

  return [];
};
