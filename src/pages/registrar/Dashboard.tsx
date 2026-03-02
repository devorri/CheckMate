import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, GraduationCap, BookOpen, ClipboardList } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

interface Stats {
    teachers: number;
    students: number;
    subjects: number;
    enrollments: number;
}

const cardVariant = {
    hidden: { opacity: 0, y: 20 },
    show: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.1, duration: 0.4 },
    }),
};

export default function RegistrarDashboard() {
    const [stats, setStats] = useState<Stats>({
        teachers: 0,
        students: 0,
        subjects: 0,
        enrollments: 0,
    });

    useEffect(() => {
        (async () => {
            const [t, s, sub, e] = await Promise.all([
                supabase.from('teachers').select('id', { count: 'exact', head: true }),
                supabase.from('students').select('id', { count: 'exact', head: true }),
                supabase.from('subjects').select('id', { count: 'exact', head: true }),
                supabase.from('subject_students').select('id', { count: 'exact', head: true }),
            ]);
            setStats({
                teachers: t.count ?? 0,
                students: s.count ?? 0,
                subjects: sub.count ?? 0,
                enrollments: e.count ?? 0,
            });
        })();
    }, []);

    const cards = [
        { label: 'Teachers', value: stats.teachers, icon: <Users size={24} />, color: '#6366f1' },
        { label: 'Students', value: stats.students, icon: <GraduationCap size={24} />, color: '#06d6a0' },
        { label: 'Subjects', value: stats.subjects, icon: <BookOpen size={24} />, color: '#f59e0b' },
        { label: 'Enrollments', value: stats.enrollments, icon: <ClipboardList size={24} />, color: '#ef4444' },
    ];

    return (
        <>
            <div className="page-header">
                <h1>Registrar Dashboard</h1>
            </div>

            <div className="grid-stats">
                {cards.map((c, i) => (
                    <motion.div
                        key={c.label}
                        className="stat-card glass"
                        variants={cardVariant}
                        initial="hidden"
                        animate="show"
                        custom={i}
                    >
                        <div
                            className="icon-wrap"
                            style={{ background: `${c.color}22`, color: c.color }}
                        >
                            {c.icon}
                        </div>
                        <div className="stat-info">
                            <h3>{c.label}</h3>
                            <div className="value">{c.value}</div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </>
    );
}
