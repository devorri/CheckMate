/* ── Database Types ─────────────────────────────────── */

export type Role = 'registrar' | 'teacher' | 'student';
export type AttendanceStatus = 'present' | 'absent';
export type SessionStatus = 'open' | 'closed';

export interface Account {
    id: string;
    username: string;
    password?: string;
    role: Role;
    is_active: boolean;
    created_at: string;
}

export interface Registrar {
    id: string;
    account_id: string;
    full_name: string;
    email: string | null;
    created_at: string;
}

export interface Teacher {
    id: string;
    account_id: string;
    employee_number: string;
    full_name: string;
    email: string | null;
    department: string | null;
    created_at: string;
    // joined
    username?: string;
}

export interface Student {
    id: string;
    account_id: string;
    student_number: string;
    full_name: string;
    email: string | null;
    course: string | null;
    year_level: number;
    created_at: string;
    // joined
    username?: string;
}

export interface Subject {
    id: string;
    subject_code: string;
    subject_name: string;
    teacher_id: string;
    schedule_days: string[];  // JSONB array e.g. ["Mon","Wed","Fri"]
    time_start: string;       // TIME e.g. "07:00:00"
    time_end: string;         // TIME e.g. "10:00:00"
    room: string | null;
    is_active: boolean;
    created_at: string;
    // joined
    teacher_name?: string;
}

export interface SubjectStudent {
    id: string;
    subject_id: string;
    student_id: string;
    enrolled_at: string;
    // joined
    student_name?: string;
    student_number?: string;
    subject_code?: string;
    subject_name?: string;
}

export interface AttendanceSession {
    id: string;
    subject_id: string;
    teacher_id: string;
    session_date: string;
    started_at: string;
    closed_at: string | null;
    status: SessionStatus;
    created_at: string;
    // joined
    subject_code?: string;
    subject_name?: string;
    teacher_name?: string;
}

export interface AttendanceRecord {
    id: string;
    session_id: string;
    student_id: string;
    scanned_at: string | null;
    status: AttendanceStatus;
    created_at: string;
    // joined
    student_name?: string;
    student_number?: string;
    subject_code?: string;
    subject_name?: string;
    session_date?: string;
}

export interface SessionUser {
    account: Account;
    profileId: string;
    fullName: string;
}
