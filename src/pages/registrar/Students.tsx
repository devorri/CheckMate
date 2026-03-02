import { useEffect, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Search, Loader2, X, QrCode } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import QRModal from '../../components/QRModal';
import type { Student } from '../../types';

export default function StudentsPage() {
    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<Student | null>(null);
    const [qrStudent, setQrStudent] = useState<Student | null>(null);

    /* form */
    const [fullName, setFullName] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [studentNumber, setStudentNumber] = useState('');
    const [email, setEmail] = useState('');
    const [course, setCourse] = useState('');
    const [yearLevel, setYearLevel] = useState('1');

    const fetchStudents = async () => {
        setLoading(true);
        const { data } = await supabase
            .from('students')
            .select('*, accounts!students_account_id_fkey(username)')
            .order('created_at', { ascending: false });

        if (data) {
            setStudents(
                data.map((s: Record<string, unknown>) => {
                    const acct = s.accounts as Record<string, string> | null;
                    return {
                        ...s,
                        username: acct?.username ?? '',
                    } as Student;
                })
            );
        }
        setLoading(false);
    };

    useEffect(() => { fetchStudents(); }, []);

    const openCreate = () => {
        setEditing(null);
        setFullName(''); setUsername(''); setPassword(''); setStudentNumber('');
        setEmail(''); setCourse(''); setYearLevel('1');
        setShowModal(true);
    };

    const openEdit = (s: Student) => {
        setEditing(s);
        setFullName(s.full_name);
        setUsername(s.username ?? '');
        setPassword('');
        setStudentNumber(s.student_number);
        setEmail(s.email ?? '');
        setCourse(s.course ?? '');
        setYearLevel(String(s.year_level));
        setShowModal(true);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        if (editing) {
            const updateAccount: Record<string, string> = {};
            if (password) updateAccount.password = password;
            if (Object.keys(updateAccount).length > 0) {
                await supabase.from('accounts').update(updateAccount).eq('id', editing.account_id);
            }
            await supabase.from('students').update({
                full_name: fullName,
                student_number: studentNumber,
                email: email || null,
                course: course || null,
                year_level: Number(yearLevel),
            }).eq('id', editing.id);
        } else {
            const { data: acct } = await supabase
                .from('accounts')
                .insert({ username, password, role: 'student' })
                .select('id')
                .single();

            if (acct) {
                await supabase.from('students').insert({
                    account_id: acct.id,
                    student_number: studentNumber,
                    full_name: fullName,
                    email: email || null,
                    course: course || null,
                    year_level: Number(yearLevel),
                });
            }
        }

        setShowModal(false);
        fetchStudents();
    };

    const handleDelete = async (s: Student) => {
        if (!confirm(`Delete student "${s.full_name}"?`)) return;
        await supabase.from('students').delete().eq('id', s.id);
        await supabase.from('accounts').delete().eq('id', s.account_id);
        fetchStudents();
    };

    const filtered = students.filter(
        (s) =>
            s.full_name.toLowerCase().includes(search.toLowerCase()) ||
            s.student_number.toLowerCase().includes(search.toLowerCase()) ||
            (s.course ?? '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <>
            <div className="page-header">
                <h1>Students</h1>
                <div className="flex gap-3">
                    <div style={{ position: 'relative' }}>
                        <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                            className="input"
                            placeholder="Search students…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ paddingLeft: 36, width: 220 }}
                        />
                    </div>
                    <button className="btn btn-primary" onClick={openCreate}>
                        <Plus size={16} /> Add Student
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="empty-state"><Loader2 size={32} className="spin" /></div>
            ) : filtered.length === 0 ? (
                <div className="empty-state"><p>No students found</p></div>
            ) : (
                <div className="table-wrapper glass">
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Student #</th>
                                <th>Course</th>
                                <th>Year</th>
                                <th>Email</th>
                                <th style={{ width: 130 }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((s) => (
                                <tr key={s.id}>
                                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{s.full_name}</td>
                                    <td>{s.student_number}</td>
                                    <td>{s.course ?? '—'}</td>
                                    <td>{s.year_level}</td>
                                    <td>{s.email ?? '—'}</td>
                                    <td>
                                        <div className="flex gap-2">
                                            <button className="btn-icon" onClick={() => setQrStudent(s)} title="QR Code" style={{ color: 'var(--accent)' }}><QrCode size={15} /></button>
                                            <button className="btn-icon" onClick={() => openEdit(s)} title="Edit"><Pencil size={15} /></button>
                                            <button className="btn-icon" onClick={() => handleDelete(s)} title="Delete" style={{ color: 'var(--danger)' }}><Trash2 size={15} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            <AnimatePresence>
                {showModal && (
                    <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)}>
                        <motion.div className="modal" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-between" style={{ marginBottom: 24 }}>
                                <h2 style={{ margin: 0 }}>{editing ? 'Edit Student' : 'New Student'}</h2>
                                <button className="btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
                            </div>

                            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                <div className="input-group">
                                    <label>Full Name</label>
                                    <input className="input" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
                                </div>
                                {!editing && (
                                    <div className="input-group">
                                        <label>Username</label>
                                        <input className="input" required value={username} onChange={(e) => setUsername(e.target.value)} />
                                    </div>
                                )}
                                <div className="input-group">
                                    <label>{editing ? 'New Password (leave blank to keep)' : 'Password'}</label>
                                    <input className="input" type="password" required={!editing} value={password} onChange={(e) => setPassword(e.target.value)} />
                                </div>
                                <div className="input-group">
                                    <label>Student Number</label>
                                    <input className="input" required value={studentNumber} onChange={(e) => setStudentNumber(e.target.value)} placeholder="STU-001" />
                                </div>
                                <div className="input-group">
                                    <label>Email (optional)</label>
                                    <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                                </div>
                                <div className="flex gap-3">
                                    <div className="input-group" style={{ flex: 2 }}>
                                        <label>Course (optional)</label>
                                        <input className="input" value={course} onChange={(e) => setCourse(e.target.value)} placeholder="BSCS" />
                                    </div>
                                    <div className="input-group" style={{ flex: 1 }}>
                                        <label>Year Level</label>
                                        <select className="input" value={yearLevel} onChange={(e) => setYearLevel(e.target.value)}>
                                            {[1, 2, 3, 4, 5, 6].map((y) => <option key={y} value={y}>{y}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="modal-actions">
                                    <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button type="submit" className="btn btn-primary">{editing ? 'Save Changes' : 'Create Student'}</button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* QR Modal */}
            <AnimatePresence>
                {qrStudent && (
                    <QRModal
                        value={qrStudent.student_number}
                        label={qrStudent.full_name}
                        subtitle={qrStudent.student_number}
                        onClose={() => setQrStudent(null)}
                    />
                )}
            </AnimatePresence>
        </>
    );
}
