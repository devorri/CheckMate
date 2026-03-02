import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, CheckCircle, Clock, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';

interface SubjectInfo {
    subject_code: string;
    subject_name: string;
    schedule_days: string[];
    time_start: string;
    time_end: string;
    room: string | null;
}

interface EnrollmentWithSubject {
    id: string;
    subject: SubjectInfo;
}

const cardVariant = {
    hidden: { opacity: 0, y: 20 },
    show: (i: number) => ({
        opacity: 1, y: 0,
        transition: { delay: i * 0.08, duration: 0.4 },
    }),
};

export default function StudentDashboard() {
    const { user } = useAuth();
    const [enrollments, setEnrollments] = useState<EnrollmentWithSubject[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        (async () => {
            /* Get enrollments with subject info */
            const { data: enrollData } = await supabase
                .from('subject_students')
                .select('id, subjects!subject_students_subject_id_fkey(subject_code, subject_name, schedule_days, time_start, time_end, room)')
                .eq('student_id', user.profileId);

            if (enrollData) {
                setEnrollments(
                    enrollData.map((e: Record<string, unknown>) => ({
                        id: e.id as string,
                        subject: e.subjects as SubjectInfo,
                    }))
                );
            }

            /* Count attendance records for this student */
            const { count } = await supabase
                .from('attendance_records')
                .select('id', { count: 'exact', head: true })
                .eq('student_id', user.profileId);
            setTotalRecords(count ?? 0);

            setLoading(false);
        })();
    }, [user]);

    if (loading) {
        return <div className="empty-state"><Loader2 size={32} className="spin" /></div>;
    }

    return (
        <>
            <div className="page-header">
                <h1>Welcome, {user?.fullName}</h1>
            </div>

            <div className="grid-stats" style={{ marginBottom: 32 }}>
                <div className="stat-card glass">
                    <div className="icon-wrap" style={{ background: 'rgba(6,214,160,0.12)', color: '#06d6a0' }}>
                        <BookOpen size={24} />
                    </div>
                    <div className="stat-info">
                        <h3>Enrolled Subjects</h3>
                        <div className="value">{enrollments.length}</div>
                    </div>
                </div>
                <div className="stat-card glass">
                    <div className="icon-wrap" style={{ background: 'rgba(99,102,241,0.12)', color: '#6366f1' }}>
                        <CheckCircle size={24} />
                    </div>
                    <div className="stat-info">
                        <h3>Attendance Records</h3>
                        <div className="value">{totalRecords}</div>
                    </div>
                </div>
            </div>

            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 16 }}>My Subjects</h2>

            {enrollments.length === 0 ? (
                <div className="empty-state"><p>You are not enrolled in any subjects yet.</p></div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
                    {enrollments.map((e, i) => (
                        <motion.div
                            key={e.id}
                            className="glass"
                            style={{ padding: 24, borderRadius: 'var(--radius-lg)' }}
                            variants={cardVariant}
                            initial="hidden"
                            animate="show"
                            custom={i}
                        >
                            <div className="flex items-center gap-3" style={{ marginBottom: 12 }}>
                                <span className="badge badge-info">{e.subject.subject_code}</span>
                                <h3 style={{ fontSize: '0.95rem', fontWeight: 600 }}>{e.subject.subject_name}</h3>
                            </div>
                            <div className="flex flex-col gap-2" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                                <div className="flex items-center gap-2">
                                    <Clock size={14} />
                                    <span>{(e.subject.schedule_days ?? []).join(', ')} · {e.subject.time_start.slice(0, 5)} – {e.subject.time_end.slice(0, 5)}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <BookOpen size={14} />
                                    <span>Room {e.subject.room ?? '—'}</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </>
    );
}
