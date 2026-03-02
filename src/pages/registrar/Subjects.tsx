import { useEffect, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Search, Loader2, X } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import type { Subject, Teacher } from '../../types';

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function SubjectsPage() {
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<Subject | null>(null);

    /* form */
    const [subjectCode, setSubjectCode] = useState('');
    const [subjectName, setSubjectName] = useState('');
    const [teacherId, setTeacherId] = useState('');
    const [scheduleDays, setScheduleDays] = useState<string[]>([]);
    const [timeStart, setTimeStart] = useState('08:00');
    const [timeEnd, setTimeEnd] = useState('09:00');
    const [room, setRoom] = useState('');

    const fetchData = async () => {
        setLoading(true);
        const [subRes, tchRes] = await Promise.all([
            supabase
                .from('subjects')
                .select('*, teachers!subjects_teacher_id_fkey(full_name)')
                .order('created_at', { ascending: false }),
            supabase.from('teachers').select('id, full_name, employee_number'),
        ]);

        if (subRes.data) {
            setSubjects(
                subRes.data.map((s: Record<string, unknown>) => {
                    const tch = s.teachers as Record<string, string> | null;
                    return { ...s, teacher_name: tch?.full_name ?? 'Unassigned' } as Subject;
                })
            );
        }
        if (tchRes.data) {
            setTeachers(tchRes.data as Teacher[]);
        }
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, []);

    const openCreate = () => {
        setEditing(null);
        setSubjectCode(''); setSubjectName(''); setTeacherId('');
        setScheduleDays([]); setTimeStart('08:00'); setTimeEnd('09:00'); setRoom('');
        setShowModal(true);
    };

    const openEdit = (s: Subject) => {
        setEditing(s);
        setSubjectCode(s.subject_code);
        setSubjectName(s.subject_name);
        setTeacherId(s.teacher_id);
        setScheduleDays(s.schedule_days ?? []);
        setTimeStart(s.time_start.slice(0, 5));
        setTimeEnd(s.time_end.slice(0, 5));
        setRoom(s.room ?? '');
        setShowModal(true);
    };

    const toggleDay = (day: string) => {
        setScheduleDays((prev) =>
            prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
        );
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const payload = {
            subject_code: subjectCode,
            subject_name: subjectName,
            teacher_id: teacherId,
            schedule_days: scheduleDays,
            time_start: timeStart,
            time_end: timeEnd,
            room: room || null,
        };

        if (editing) {
            await supabase.from('subjects').update(payload).eq('id', editing.id);
        } else {
            await supabase.from('subjects').insert(payload);
        }
        setShowModal(false);
        fetchData();
    };

    const handleDelete = async (s: Subject) => {
        if (!confirm(`Delete subject "${s.subject_code} - ${s.subject_name}"?`)) return;
        await supabase.from('subjects').delete().eq('id', s.id);
        fetchData();
    };

    const filtered = subjects.filter(
        (s) =>
            s.subject_code.toLowerCase().includes(search.toLowerCase()) ||
            s.subject_name.toLowerCase().includes(search.toLowerCase()) ||
            (s.teacher_name ?? '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <>
            <div className="page-header">
                <h1>Subjects</h1>
                <div className="flex gap-3">
                    <div style={{ position: 'relative' }}>
                        <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input className="input" placeholder="Search subjects…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: 36, width: 220 }} />
                    </div>
                    <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add Subject</button>
                </div>
            </div>

            {loading ? (
                <div className="empty-state"><Loader2 size={32} className="spin" /></div>
            ) : filtered.length === 0 ? (
                <div className="empty-state"><p>No subjects found</p></div>
            ) : (
                <div className="table-wrapper glass">
                    <table>
                        <thead>
                            <tr>
                                <th>Code</th>
                                <th>Name</th>
                                <th>Teacher</th>
                                <th>Schedule</th>
                                <th>Time</th>
                                <th>Room</th>
                                <th style={{ width: 100 }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((s) => (
                                <tr key={s.id}>
                                    <td><span className="badge badge-info">{s.subject_code}</span></td>
                                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{s.subject_name}</td>
                                    <td>{s.teacher_name}</td>
                                    <td>{(s.schedule_days ?? []).join(', ')}</td>
                                    <td>{s.time_start.slice(0, 5)}–{s.time_end.slice(0, 5)}</td>
                                    <td>{s.room ?? '—'}</td>
                                    <td>
                                        <div className="flex gap-2">
                                            <button className="btn-icon" onClick={() => openEdit(s)}><Pencil size={15} /></button>
                                            <button className="btn-icon" onClick={() => handleDelete(s)} style={{ color: 'var(--danger)' }}><Trash2 size={15} /></button>
                                        </div>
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
                                <h2 style={{ margin: 0 }}>{editing ? 'Edit Subject' : 'New Subject'}</h2>
                                <button className="btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
                            </div>

                            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                <div className="flex gap-3">
                                    <div className="input-group" style={{ flex: 1 }}>
                                        <label>Subject Code</label>
                                        <input className="input" required value={subjectCode} onChange={(e) => setSubjectCode(e.target.value)} placeholder="CS101" />
                                    </div>
                                    <div className="input-group" style={{ flex: 2 }}>
                                        <label>Subject Name</label>
                                        <input className="input" required value={subjectName} onChange={(e) => setSubjectName(e.target.value)} placeholder="Programming 1" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label>Teacher</label>
                                    <select className="input" required value={teacherId} onChange={(e) => setTeacherId(e.target.value)}>
                                        <option value="">Select teacher…</option>
                                        {teachers.map((t) => (
                                            <option key={t.id} value={t.id}>{t.full_name} ({t.employee_number})</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label>Schedule Days</label>
                                    <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                                        {ALL_DAYS.map((day) => (
                                            <button
                                                key={day}
                                                type="button"
                                                className={`btn btn-sm ${scheduleDays.includes(day) ? 'btn-primary' : 'btn-ghost'}`}
                                                onClick={() => toggleDay(day)}
                                            >
                                                {day}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <div className="input-group" style={{ flex: 1 }}>
                                        <label>Start Time</label>
                                        <input className="input" type="time" required value={timeStart} onChange={(e) => setTimeStart(e.target.value)} />
                                    </div>
                                    <div className="input-group" style={{ flex: 1 }}>
                                        <label>End Time</label>
                                        <input className="input" type="time" required value={timeEnd} onChange={(e) => setTimeEnd(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label>Room (optional)</label>
                                    <input className="input" value={room} onChange={(e) => setRoom(e.target.value)} />
                                </div>
                                <div className="modal-actions">
                                    <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button type="submit" className="btn btn-primary">{editing ? 'Save Changes' : 'Create Subject'}</button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
