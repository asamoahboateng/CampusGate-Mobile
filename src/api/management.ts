import { createApiClient } from './client';
import {
  ApiResponse,
  Student,
  Guardian,
  CreateStudentRequest,
  UpdateStudentRequest,
  CreateGuardianRequest,
  UpdateGuardianRequest,
  AccessCodeData,
  GenerateAccessCodeRequest,
} from '../types';

// Student Management
export const getStudents = async (): Promise<Student[]> => {
  const client = await createApiClient();
  const response = await client.get('/students');

  // Handle different response formats
  const data = response.data;

  // Format: { success: true, data: Student[] }
  if (data.success && data.data) {
    return data.data;
  }

  // Format: { students: Student[] }
  if (data.students) {
    return data.students;
  }

  // Format: Student[] (direct array)
  if (Array.isArray(data)) {
    return data;
  }

  return [];
};

export const getStudent = async (id: number): Promise<Student> => {
  const client = await createApiClient();
  const response = await client.get<ApiResponse<Student>>(`/students/${id}`);

  if (response.data.success && response.data.data) {
    return response.data.data;
  }

  throw new Error('Failed to get student');
};

export const createStudent = async (data: CreateStudentRequest): Promise<Student> => {
  const client = await createApiClient();
  const response = await client.post<ApiResponse<Student>>('/students', data);

  if (response.data.success && response.data.data) {
    return response.data.data;
  }

  throw new Error(response.data.message || 'Failed to create student');
};

export const updateStudent = async (id: number, data: UpdateStudentRequest): Promise<Student> => {
  const client = await createApiClient();
  const response = await client.put<ApiResponse<Student>>(`/students/${id}`, data);

  if (response.data.success && response.data.data) {
    return response.data.data;
  }

  throw new Error(response.data.message || 'Failed to update student');
};

export const toggleStudentStatus = async (id: number): Promise<Student> => {
  const client = await createApiClient();
  const response = await client.patch<ApiResponse<Student>>(`/students/${id}/toggle-status`);

  if (response.data.success && response.data.data) {
    return response.data.data;
  }

  throw new Error(response.data.message || 'Failed to update student status');
};

// Guardian Management
export const getGuardians = async (): Promise<Guardian[]> => {
  const client = await createApiClient();
  const response = await client.get('/guardians');

  // Handle different response formats
  const data = response.data;

  // Format: { success: true, data: Guardian[] }
  if (data.success && data.data) {
    return data.data;
  }

  // Format: { guardians: Guardian[] }
  if (data.guardians) {
    return data.guardians;
  }

  // Format: Guardian[] (direct array)
  if (Array.isArray(data)) {
    return data;
  }

  return [];
};

export const getGuardian = async (id: number): Promise<Guardian> => {
  const client = await createApiClient();
  const response = await client.get<ApiResponse<Guardian>>(`/guardians/${id}`);

  if (response.data.success && response.data.data) {
    return response.data.data;
  }

  throw new Error('Failed to get guardian');
};

export const createGuardian = async (data: CreateGuardianRequest): Promise<Guardian> => {
  const client = await createApiClient();
  const response = await client.post<ApiResponse<Guardian>>('/guardians', data);

  if (response.data.success && response.data.data) {
    return response.data.data;
  }

  throw new Error(response.data.message || 'Failed to create guardian');
};

export const updateGuardian = async (id: number, data: UpdateGuardianRequest): Promise<Guardian> => {
  const client = await createApiClient();
  const response = await client.put<ApiResponse<Guardian>>(`/guardians/${id}`, data);

  if (response.data.success && response.data.data) {
    return response.data.data;
  }

  throw new Error(response.data.message || 'Failed to update guardian');
};

export const toggleGuardianStatus = async (id: number): Promise<Guardian> => {
  const client = await createApiClient();
  const response = await client.patch<ApiResponse<Guardian>>(`/guardians/${id}/toggle-status`);

  if (response.data.success && response.data.data) {
    return response.data.data;
  }

  throw new Error(response.data.message || 'Failed to update guardian status');
};

// Link student and guardian
export const linkStudentGuardian = async (studentId: number, guardianId: number): Promise<void> => {
  const client = await createApiClient();
  const response = await client.post<ApiResponse<void>>(`/students/${studentId}/guardians/${guardianId}`);

  if (!response.data.success) {
    throw new Error(response.data.message || 'Failed to link student and guardian');
  }
};

export const unlinkStudentGuardian = async (studentId: number, guardianId: number): Promise<void> => {
  const client = await createApiClient();
  const response = await client.delete<ApiResponse<void>>(`/students/${studentId}/guardians/${guardianId}`);

  if (!response.data.success) {
    throw new Error(response.data.message || 'Failed to unlink student and guardian');
  }
};

// Access Code Management
export const getAccessCodes = async (guardianId?: number, studentId?: number): Promise<AccessCodeData[]> => {
  const client = await createApiClient();
  const params: Record<string, any> = { active_only: true };
  if (guardianId) params.guardian_id = guardianId;
  if (studentId) params.student_id = studentId;

  const response = await client.get('/access-codes', { params });

  if (response.data.success && response.data.data) {
    return response.data.data;
  }

  return [];
};

export const getGuardianAccessCodes = async (guardianId: number): Promise<AccessCodeData[]> => {
  const client = await createApiClient();
  const response = await client.get(`/guardians/${guardianId}/access-codes`);

  if (response.data.success && response.data.data) {
    return response.data.data;
  }

  return [];
};

export const getStudentAccessCodes = async (studentId: number): Promise<AccessCodeData[]> => {
  const client = await createApiClient();
  const response = await client.get(`/students/${studentId}/access-codes`);

  if (response.data.success && response.data.data) {
    return response.data.data;
  }

  return [];
};

export const generateAccessCode = async (data: GenerateAccessCodeRequest): Promise<AccessCodeData> => {
  const client = await createApiClient();
  const response = await client.post<ApiResponse<AccessCodeData>>('/access-codes', data);

  if (response.data.success && response.data.data) {
    return response.data.data;
  }

  throw new Error(response.data.message || 'Failed to generate access code');
};

export const generateAccessCodesForGuardian = async (guardianId: number): Promise<AccessCodeData[]> => {
  const client = await createApiClient();
  const response = await client.post<ApiResponse<AccessCodeData[]>>(`/guardians/${guardianId}/access-codes/generate`);

  if (response.data.success && response.data.data) {
    return response.data.data;
  }

  throw new Error(response.data.message || 'Failed to generate access codes');
};

export const deactivateAccessCode = async (id: number): Promise<void> => {
  const client = await createApiClient();
  const response = await client.patch<ApiResponse<void>>(`/access-codes/${id}/deactivate`);

  if (!response.data.success) {
    throw new Error(response.data.message || 'Failed to deactivate access code');
  }
};
