import { useEffect, useState } from 'react';
import { Loader2, Search, Filter } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import type { AttendanceRecord, Subject } from '../../types';

export default function TeacherAttendance() {
    const { user } = useAuth();
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [selectedSubject, setSelectedSubject] = useState('');
    const [records, setRecords] = useState<AttendanceRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    /* Fetch teacher's subjects */
    useEffect(() => {
        if (!user) return;
        (async () => {
            const { data } = await supabase
                .from('subjects')
                .select('id, subject_code, subject_name')
                .eq('teacher_id', user.profileId)
                .eq('is_active', true);
            if (data && data.length > 0) {
                const mapped = data.map((d) => d as unknown as Subject);
                setSubjects(mapped);
                setSelectedSubject(data[0].id);
            }
            setLoading(false);
        })();
    }, [user]);

    /* Fetch attendance records for selected subject */
    useEffect(() => {
        if (!selectedSubject) return;
        (async () => {
            setLoading(true);
            const { data } = await supabase
                .from('attendance_records')
                .select(`
          *,
          students!attendance_records_student_id_fkey(full_name, student_number),
          attendance_sessions!attendance_records_session_id_fkey(session_date, subject_id)
        `)
                .order('created_at', { ascending: false });

            if (data) {
                const mapped = data
                    .filter((rec: Record<string, unknown>) => {
                        const sess = rec.attendance_sessions as Record<string, unknown> | null;
                        return sess?.subject_id === selectedSubject;
                    })
                    .map((rec: Record<string, unknown>) => {
                        const stud = rec.students as Record<string, string> | null;
                        const sess = rec.attendance_sessions as Record<string, string> | null;
                        return {
                            ...rec,
                            student_name: stud?.full_name ?? '',
                            student_number: stud?.student_number ?? '',
                            session_date: sess?.session_date ?? '',
                        } as AttendanceRecord;
                    });
                setRecords(mapped);
            }
            setLoading(false);
        })();
    }, [selectedSubject]);

    const statusBadge = (status: string) => {
        const classes: Record<string, string> = {
            present: 'badge-success',
            absent: 'badge-danger',
        };
        return <span className={`badge ${classes[status] ?? 'badge-info'}`}>{status}</span>;
    };

    const filtered = records.filter(
        (r) =>
            (r.student_name ?? '').toLowerCase().includes(search.toLowerCase()) ||
            (r.student_number ?? '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <>
            <div className="page-header">
                <h1>Attendance Records</h1>
                <div className="flex gap-3">
                    <div style={{ position: 'relative' }}>
                        <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input className="input" placeholder="Search student…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: 36, width: 200 }} />
                    </div>
                    <div style={{ position: 'relative' }}>
                        <Filter size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <select className="input" value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} style={{ paddingLeft: 36 }}>
                            {subjects.map((s) => (
                                <option key={s.id} value={s.id}>{s.subject_code} – {s.subject_name}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="empty-state"><Loader2 size={32} className="spin" /></div>
            ) : filtered.length === 0 ? (
                <div className="empty-state"><p>No attendance records found for this subject.</p></div>
            ) : (
                <div className="table-wrapper glass">
                    <table>
                        <thead>
                            <tr>
                                <th>Student</th>
                                <th>Student #</th>
                                <th>Session Date</th>
                                <th>Scanned At</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((r) => (
                                <tr key={r.id}>
                                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{r.student_name}</td>
                                    <td>{r.student_number}</td>
                                    <td>{r.session_date ? new Date(r.session_date).toLocaleDateString() : '—'}</td>
                                    <td>{r.scanned_at ? new Date(r.scanned_at).toLocaleString() : '—'}</td>
                                    <td>{statusBadge(r.status)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}
