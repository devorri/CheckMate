import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Users, Clock, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import type { Subject } from '../../types';

const cardVariant = {
    hidden: { opacity: 0, y: 20 },
    show: (i: number) => ({
        opacity: 1, y: 0,
        transition: { delay: i * 0.1, duration: 0.4 },
    }),
};

export default function TeacherDashboard() {
    const { user } = useAuth();
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        (async () => {
            const { data } = await supabase
                .from('subjects')
                .select('*')
                .eq('teacher_id', user.profileId)
                .eq('is_active', true)
                .order('subject_code');

            if (data) setSubjects(data as Subject[]);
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
                    <div className="icon-wrap" style={{ background: 'rgba(99,102,241,0.12)', color: '#6366f1' }}>
                        <BookOpen size={24} />
                    </div>
                    <div className="stat-info">
                        <h3>My Subjects</h3>
                        <div className="value">{subjects.length}</div>
                    </div>
                </div>
            </div>

            {subjects.length === 0 ? (
                <div className="empty-state"><p>You have no assigned subjects yet.</p></div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
                    {subjects.map((s, i) => (
                        <motion.div
                            key={s.id}
                            className="glass"
                            style={{ padding: 24, borderRadius: 'var(--radius-lg)' }}
                            variants={cardVariant}
                            initial="hidden"
                            animate="show"
                            custom={i}
                        >
                            <div className="flex items-center gap-3" style={{ marginBottom: 16 }}>
                                <span className="badge badge-info">{s.subject_code}</span>
                                <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{s.subject_name}</h3>
                            </div>
                            <div className="flex flex-col gap-2" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                <div className="flex items-center gap-2">
                                    <Clock size={14} />
                                    <span>{(s.schedule_days ?? []).join(', ')} · {s.time_start.slice(0, 5)} – {s.time_end.slice(0, 5)}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Users size={14} />
                                    <span>Room {s.room ?? '—'}</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </>
    );
}
