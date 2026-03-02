import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    LayoutDashboard,
    Users,
    GraduationCap,
    BookOpen,
    ClipboardList,
    LogOut,
    ShieldCheck,
    Menu,
    X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import type { Role } from '../types';
import './Layout.css';

interface NavItem {
    label: string;
    to: string;
    icon: React.ReactNode;
}

const NAV_BY_ROLE: Record<Role, NavItem[]> = {
    registrar: [
        { label: 'Dashboard', to: '/registrar', icon: <LayoutDashboard size={20} /> },
        { label: 'Teachers', to: '/registrar/teachers', icon: <Users size={20} /> },
        { label: 'Students', to: '/registrar/students', icon: <GraduationCap size={20} /> },
        { label: 'Subjects', to: '/registrar/subjects', icon: <BookOpen size={20} /> },
        { label: 'Enrollments', to: '/registrar/enrollments', icon: <ClipboardList size={20} /> },
    ],
    teacher: [
        { label: 'Dashboard', to: '/teacher', icon: <LayoutDashboard size={20} /> },
        { label: 'Attendance', to: '/teacher/attendance', icon: <ClipboardList size={20} /> },
    ],
    student: [
        { label: 'Dashboard', to: '/student', icon: <LayoutDashboard size={20} /> },
        { label: 'My Attendance', to: '/student/attendance', icon: <ClipboardList size={20} /> },
    ],
};

export default function Layout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    if (!user) return null;

    const navItems = NAV_BY_ROLE[user.account.role] ?? [];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="app-layout">
            {/* Mobile overlay */}
            {sidebarOpen && (
                <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
            )}

            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <div className="sidebar-logo">
                        <ShieldCheck size={24} />
                        <span>CheckMate</span>
                    </div>
                    <button className="btn-icon mobile-close" onClick={() => setSidebarOpen(false)}>
                        <X size={20} />
                    </button>
                </div>

                <nav className="sidebar-nav">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.to === `/${user.account.role}`}
                            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            {item.icon}
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <div className="user-info">
                        <div className="user-avatar">
                            {user.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div className="user-details">
                            <span className="user-name">{user.fullName}</span>
                            <span className="user-role">{user.account.role}</span>
                        </div>
                    </div>
                    <button className="btn-icon" onClick={handleLogout} title="Sign out">
                        <LogOut size={18} />
                    </button>
                </div>
            </aside>

            {/* Main */}
            <div className="main-area">
                <header className="topbar">
                    <button className="btn-icon mobile-menu" onClick={() => setSidebarOpen(true)}>
                        <Menu size={20} />
                    </button>
                    <div className="topbar-role badge badge-info">{user.account.role}</div>
                </header>

                <motion.main
                    className="main-content"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.25 }}
                >
                    <Outlet />
                </motion.main>
            </div>
        </div>
    );
}
