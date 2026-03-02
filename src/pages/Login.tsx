import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, LogIn, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types';
import './Login.css';

const ROLE_REDIRECT: Record<Role, string> = {
    registrar: '/registrar',
    teacher: '/teacher',
    student: '/student',
};

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(username, password);
            /* After login, user state updates → we need to read new role */
            const stored = localStorage.getItem('checkmate_session');
            if (stored) {
                const { account } = JSON.parse(stored);
                navigate(ROLE_REDIRECT[account.role as Role] ?? '/');
            }
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            {/* Decorative orbs */}
            <div className="login-orb orb-1" />
            <div className="login-orb orb-2" />

            <motion.div
                className="login-card glass"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
            >
                <div className="login-logo">
                    <div className="logo-icon">
                        <ShieldCheck size={32} />
                    </div>
                    <h1>CheckMate</h1>
                    <p>Attendance Monitoring System</p>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    {error && (
                        <motion.div
                            className="login-error"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                        >
                            {error}
                        </motion.div>
                    )}

                    <div className="input-group">
                        <label htmlFor="username">Username</label>
                        <input
                            id="username"
                            className="input"
                            type="text"
                            placeholder="Enter your username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            autoFocus
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            className="input"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button className="btn btn-primary login-btn" type="submit" disabled={loading}>
                        {loading ? <Loader2 size={18} className="spin" /> : <LogIn size={18} />}
                        {loading ? 'Signing in…' : 'Sign In'}
                    </button>
                </form>

                <p className="login-footer">
                    Contact your registrar for account credentials.
                </p>
            </motion.div>
        </div>
    );
}
