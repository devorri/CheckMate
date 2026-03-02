import { useEffect, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Search, Loader2, X, QrCode } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import QRModal from '../../components/QRModal';
import type { Teacher } from '../../types';

export default function TeachersPage() {
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<Teacher | null>(null);
    const [qrTeacher, setQrTeacher] = useState<Teacher | null>(null);

    /* form state */
    const [fullName, setFullName] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [employeeNumber, setEmployeeNumber] = useState('');
    const [email, setEmail] = useState('');
    const [department, setDepartment] = useState('');

    const fetchTeachers = async () => {
        setLoading(true);
        const { data } = await supabase
            .from('teachers')
            .select('*, accounts!teachers_account_id_fkey(username)')
            .order('created_at', { ascending: false });

        if (data) {
            setTeachers(
                data.map((t: Record<string, unknown>) => {
                    const acct = t.accounts as Record<string, string> | null;
                    return {
                        ...t,
                        username: acct?.username ?? '',
                    } as Teacher;
                })
            );
        }
        setLoading(false);
    };

    useEffect(() => { fetchTeachers(); }, []);

    const openCreate = () => {
        setEditing(null);
        setFullName(''); setUsername(''); setPassword('');
        setEmployeeNumber(''); setEmail(''); setDepartment('');
        setShowModal(true);
    };

    const openEdit = (t: Teacher) => {
        setEditing(t);
        setFullName(t.full_name);
        setUsername(t.username ?? '');
        setPassword('');
        setEmployeeNumber(t.employee_number);
        setEmail(t.email ?? '');
        setDepartment(t.department ?? '');
        setShowModal(true);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        if (editing) {
            /* Update account */
            const updateAccount: Record<string, string> = {};
            if (password) updateAccount.password = password;
            if (Object.keys(updateAccount).length > 0) {
                await supabase.from('accounts').update(updateAccount).eq('id', editing.account_id);
            }
            /* Update teacher */
            await supabase
                .from('teachers')
                .update({
                    full_name: fullName,
                    employee_number: employeeNumber,
                    email: email || null,
                    department: department || null,
                })
                .eq('id', editing.id);
        } else {
            /* Create account first */
            const { data: acct } = await supabase
                .from('accounts')
                .insert({ username, password, role: 'teacher' })
                .select('id')
                .single();

            if (acct) {
                await supabase.from('teachers').insert({
                    account_id: acct.id,
                    employee_number: employeeNumber,
                    full_name: fullName,
                    email: email || null,
                    department: department || null,
                });
            }
        }

        setShowModal(false);
        fetchTeachers();
    };

    const handleDelete = async (t: Teacher) => {
        if (!confirm(`Delete teacher "${t.full_name}"?`)) return;
        await supabase.from('teachers').delete().eq('id', t.id);
        await supabase.from('accounts').delete().eq('id', t.account_id);
        fetchTeachers();
    };

    const filtered = teachers.filter(
        (t) =>
            t.full_name.toLowerCase().includes(search.toLowerCase()) ||
            t.employee_number.toLowerCase().includes(search.toLowerCase()) ||
            (t.department ?? '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <>
            <div className="page-header">
                <h1>Teachers</h1>
                <div className="flex gap-3">
                    <div style={{ position: 'relative' }}>
                        <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                            className="input"
                            placeholder="Search teachers…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ paddingLeft: 36, width: 220 }}
                        />
                    </div>
                    <button className="btn btn-primary" onClick={openCreate}>
                        <Plus size={16} /> Add Teacher
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="empty-state"><Loader2 size={32} className="spin" /></div>
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <p>No teachers found</p>
                </div>
            ) : (
                <div className="table-wrapper glass">
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Employee #</th>
                                <th>Department</th>
                                <th>Email</th>
                                <th>Username</th>
                                <th style={{ width: 130 }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((t) => (
                                <tr key={t.id}>
                                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{t.full_name}</td>
                                    <td>{t.employee_number}</td>
                                    <td>{t.department ?? '—'}</td>
                                    <td>{t.email ?? '—'}</td>
                                    <td><span className="badge badge-info">{t.username}</span></td>
                                    <td>
                                        <div className="flex gap-2">
                                            <button className="btn-icon" onClick={() => setQrTeacher(t)} title="QR Code" style={{ color: 'var(--accent)' }}>
                                                <QrCode size={15} />
                                            </button>
                                            <button className="btn-icon" onClick={() => openEdit(t)} title="Edit">
                                                <Pencil size={15} />
                                            </button>
                                            <button className="btn-icon" onClick={() => handleDelete(t)} title="Delete" style={{ color: 'var(--danger)' }}>
                                                <Trash2 size={15} />
                                            </button>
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
                    <motion.div
                        className="modal-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowModal(false)}
                    >
                        <motion.div
                            className="modal"
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between" style={{ marginBottom: 24 }}>
                                <h2 style={{ margin: 0 }}>{editing ? 'Edit Teacher' : 'New Teacher'}</h2>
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
                                    <label>Employee Number</label>
                                    <input className="input" required value={employeeNumber} onChange={(e) => setEmployeeNumber(e.target.value)} placeholder="EMP-001" />
                                </div>
                                <div className="input-group">
                                    <label>Email (optional)</label>
                                    <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                                </div>
                                <div className="input-group">
                                    <label>Department (optional)</label>
                                    <input className="input" value={department} onChange={(e) => setDepartment(e.target.value)} />
                                </div>
                                <div className="modal-actions">
                                    <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button type="submit" className="btn btn-primary">{editing ? 'Save Changes' : 'Create Teacher'}</button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* QR Modal */}
            <AnimatePresence>
                {qrTeacher && (
                    <QRModal
                        value={qrTeacher.employee_number}
                        label={qrTeacher.full_name}
                        subtitle={qrTeacher.employee_number}
                        onClose={() => setQrTeacher(null)}
                    />
                )}
            </AnimatePresence>
        </>
    );
}
