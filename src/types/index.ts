export interface User {
  id: number;
  name: string;
  first_name: string | null;
  last_name: string | null;
  email: string;
  phone: string | null;
  is_active?: boolean;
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
  is_at_school?: boolean;
  last_transit_type?: 'drop_off' | 'pick_up' | null;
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
