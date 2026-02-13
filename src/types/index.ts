export interface School {
  id: number;
  uuid: string;
  name: string;
  code: string;
  logo_url: string | null;
  timezone: string;
}

export interface User {
  id: number;
  name: string;
  first_name: string | null;
  last_name: string | null;
  email: string;
  phone: string | null;
  is_active?: boolean;
  role: 'super_admin' | 'school_admin' | 'staff';
  is_super_admin: boolean;
  school?: School | null;
}

export interface Student {
  id: number;
  uuid: string;
  student_id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  grade: string;
  classroom: string | null;
  photo_url: string | null;
  is_active: boolean;
  is_at_school?: boolean;
  last_transit_type?: 'drop_off' | 'pick_up' | null;
  guardians?: Guardian[];
}

export interface Guardian {
  id: number;
  uuid: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  photo_url: string | null;
  relationship?: string | null;
  is_active: boolean;
  students?: Student[];
}

export interface AccessCode {
  id: number;
  code: string;
  expires_at: string | null;
}

export interface StudentStatus {
  is_at_school: boolean;
  last_transit_type: 'drop_off' | 'pick_up' | null;
  last_transit_at: string | null;
}

export interface VerifyCodeResponse {
  success: boolean;
  message: string;
  data?: {
    access_code: AccessCode;
    guardian: Guardian;
    student: Student;
    student_status: StudentStatus;
  };
}

export interface TransitLog {
  id: number;
  uuid: string;
  transit_type: 'drop_off' | 'pick_up';
  verification_method: 'qr_code' | 'manual_code' | 'manual_override';
  recorded_at: string;
  student: {
    id: number;
    full_name: string;
    grade: string;
    classroom: string | null;
    photo_url: string | null;
  };
  guardian: {
    id: number;
    full_name: string;
    photo_url: string | null;
  } | null;
  recorded_by: {
    id: number;
    name: string;
  } | null;
}

export interface TodayStats {
  drop_offs: number;
  pick_ups: number;
  unique_students: number;
  students_at_school: number;
  date: string;
}

export interface RecordTransitRequest {
  student_id: number;
  guardian_id?: number;
  access_code?: string;
  transit_type: 'drop_off' | 'pick_up';
  verification_method?: 'qr_code' | 'manual_code' | 'manual_override';
  device_id?: string;
  latitude?: number;
  longitude?: number;
  location_name?: string;
  notes?: string;
}

export interface PendingTransit extends RecordTransitRequest {
  id: string;
  timestamp: string;
  studentName?: string;
  guardianName?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

// Registration types
export interface RegisterSchoolRequest {
  school_name: string;
  school_code: string;
  timezone: string;
  admin_name: string;
  admin_email: string;
  admin_password: string;
  admin_phone?: string;
}

export interface RegisterSchoolResponse {
  school: School;
  user: User;
  token: string;
}

// Student management types
export interface CreateStudentRequest {
  student_id: string;
  first_name: string;
  last_name: string;
  grade: string;
  classroom?: string;
  date_of_birth?: string;
  medical_notes?: string;
  notes?: string;
  guardian_ids?: number[];
}

export interface UpdateStudentRequest {
  first_name?: string;
  last_name?: string;
  grade?: string;
  classroom?: string;
  date_of_birth?: string;
  medical_notes?: string;
  notes?: string;
  is_active?: boolean;
}

// Guardian management types
export interface CreateGuardianRequest {
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  phone_secondary?: string;
  address?: string;
  notes?: string;
  relationship?: string;
  student_ids?: number[];
}

export interface UpdateGuardianRequest {
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  phone_secondary?: string;
  address?: string;
  notes?: string;
  relationship?: string;
  is_active?: boolean;
}

// Access code types
export interface AccessCodeData {
  id: number;
  uuid: string;
  code: string;
  is_active: boolean;
  is_valid: boolean;
  expires_at: string | null;
  last_used_at: string | null;
  use_count: number;
  notes: string | null;
  created_at: string;
  guardian: {
    id: number;
    full_name: string;
    phone: string | null;
  } | null;
  student: {
    id: number;
    full_name: string;
    student_id: string;
    grade: string;
  } | null;
}

export interface GenerateAccessCodeRequest {
  guardian_id: number;
  student_id: number;
  expires_at?: string;
  notes?: string;
}
