import { useEffect, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Search, Loader2, X } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import type { SubjectStudent, Student, Subject } from '../../types';

export default function EnrollmentsPage() {
    const [enrollments, setEnrollments] = useState<SubjectStudent[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);

    /* form */
    const [studentId, setStudentId] = useState('');
    const [subjectId, setSubjectId] = useState('');

    const fetchData = async () => {
        setLoading(true);
        const [enrollRes, studRes, subRes] = await Promise.all([
            supabase
                .from('subject_students')
                .select(`
          *,
          students!subject_students_student_id_fkey(student_number, full_name),
          subjects!subject_students_subject_id_fkey(subject_code, subject_name)
        `)
                .order('enrolled_at', { ascending: false }),
            supabase.from('students').select('id, student_number, full_name'),
            supabase.from('subjects').select('id, subject_code, subject_name'),
        ]);

        if (enrollRes.data) {
            setEnrollments(
                enrollRes.data.map((e: Record<string, unknown>) => {
                    const stud = e.students as Record<string, string> | null;
                    const subj = e.subjects as Record<string, string> | null;
                    return {
                        ...e,
                        student_name: stud?.full_name ?? '',
                        student_number: stud?.student_number ?? '',
                        subject_code: subj?.subject_code ?? '',
                        subject_name: subj?.subject_name ?? '',
                    } as SubjectStudent;
                })
            );
        }
        if (studRes.data) setStudents(studRes.data as Student[]);
        if (subRes.data) setSubjects(subRes.data as Subject[]);
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, []);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        await supabase.from('subject_students').insert({ student_id: studentId, subject_id: subjectId });
        setShowModal(false);
        fetchData();
    };

    const handleDelete = async (en: SubjectStudent) => {
        if (!confirm(`Remove enrollment for "${en.student_name}" in "${en.subject_code}"?`)) return;
        await supabase.from('subject_students').delete().eq('id', en.id);
        fetchData();
    };

    const filtered = enrollments.filter(
        (e) =>
            (e.student_name ?? '').toLowerCase().includes(search.toLowerCase()) ||
            (e.subject_code ?? '').toLowerCase().includes(search.toLowerCase()) ||
            (e.subject_name ?? '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <>
            <div className="page-header">
                <h1>Enrollments</h1>
                <div className="flex gap-3">
                    <div style={{ position: 'relative' }}>
                        <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input className="input" placeholder="Search enrollments…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: 36, width: 220 }} />
                    </div>
                    <button className="btn btn-primary" onClick={() => { setStudentId(''); setSubjectId(''); setShowModal(true); }}>
                        <Plus size={16} /> Enroll Student
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="empty-state"><Loader2 size={32} className="spin" /></div>
            ) : filtered.length === 0 ? (
                <div className="empty-state"><p>No enrollments found</p></div>
            ) : (
                <div className="table-wrapper glass">
                    <table>
                        <thead>
                            <tr>
                                <th>Student</th>
                                <th>Student #</th>
                                <th>Subject Code</th>
                                <th>Subject Name</th>
                                <th>Enrolled</th>
                                <th style={{ width: 60 }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((e) => (
                                <tr key={e.id}>
                                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{e.student_name}</td>
                                    <td>{e.student_number}</td>
                                    <td><span className="badge badge-info">{e.subject_code}</span></td>
                                    <td>{e.subject_name}</td>
                                    <td>{new Date(e.enrolled_at).toLocaleDateString()}</td>
                                    <td>
                                        <button className="btn-icon" onClick={() => handleDelete(e)} style={{ color: 'var(--danger)' }} title="Remove">
                                            <Trash2 size={15} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <AnimatePresence>
                {showModal && (
                    <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)}>
                        <motion.div className="modal" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-between" style={{ marginBottom: 24 }}>
                                <h2 style={{ margin: 0 }}>Enroll Student</h2>
                                <button className="btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
                            </div>

                            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                <div className="input-group">
                                    <label>Student</label>
                                    <select className="input" required value={studentId} onChange={(e) => setStudentId(e.target.value)}>
                                        <option value="">Select student…</option>
                                        {students.map((s) => (
                                            <option key={s.id} value={s.id}>{s.full_name} ({s.student_number})</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label>Subject</label>
                                    <select className="input" required value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                                        <option value="">Select subject…</option>
                                        {subjects.map((s) => (
                                            <option key={s.id} value={s.id}>{s.subject_code} – {s.subject_name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="modal-actions">
                                    <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button type="submit" className="btn btn-primary">Enroll</button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
