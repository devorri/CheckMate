import { useEffect, useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import type { AttendanceRecord } from '../../types';

export default function StudentAttendance() {
    const { user } = useAuth();
    const [records, setRecords] = useState<AttendanceRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (!user) return;
        (async () => {
            const { data } = await supabase
                .from('attendance_records')
                .select(`
          *,
          attendance_sessions!attendance_records_session_id_fkey(
            session_date,
            subjects!attendance_sessions_subject_id_fkey(subject_code, subject_name)
          )
        `)
                .eq('student_id', user.profileId)
                .order('created_at', { ascending: false });

            if (data) {
                setRecords(
                    data.map((rec: Record<string, unknown>) => {
                        const sess = rec.attendance_sessions as Record<string, unknown> | null;
                        const subj = sess?.subjects as Record<string, string> | null;
                        return {
                            ...rec,
                            subject_code: subj?.subject_code ?? '',
                            subject_name: subj?.subject_name ?? '',
                            session_date: (sess?.session_date as string) ?? '',
                        } as AttendanceRecord;
                    })
                );
            }
            setLoading(false);
        })();
    }, [user]);

    const statusBadge = (status: string) => {
        const classes: Record<string, string> = {
            present: 'badge-success',
            absent: 'badge-danger',
        };
        return <span className={`badge ${classes[status] ?? 'badge-info'}`}>{status}</span>;
    };

    const filtered = records.filter(
        (r) =>
            (r.subject_code ?? '').toLowerCase().includes(search.toLowerCase()) ||
            (r.subject_name ?? '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <>
            <div className="page-header">
                <h1>My Attendance</h1>
                <div style={{ position: 'relative' }}>
                    <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input className="input" placeholder="Search by subject…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: 36, width: 220 }} />
                </div>
            </div>

            {loading ? (
                <div className="empty-state"><Loader2 size={32} className="spin" /></div>
            ) : filtered.length === 0 ? (
                <div className="empty-state"><p>No attendance records yet.</p></div>
            ) : (
                <div className="table-wrapper glass">
                    <table>
                        <thead>
                            <tr>
                                <th>Subject Code</th>
                                <th>Subject Name</th>
                                <th>Session Date</th>
                                <th>Scanned At</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((r) => (
                                <tr key={r.id}>
                                    <td><span className="badge badge-info">{r.subject_code}</span></td>
                                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{r.subject_name}</td>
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
