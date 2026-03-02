import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    type ReactNode,
} from 'react';
import { supabase } from '../lib/supabaseClient';
import type { Account, Role, SessionUser } from '../types';

interface AuthState {
    user: SessionUser | null;
    loading: boolean;
}

interface AuthContextValue extends AuthState {
    login: (username: string, password: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const SESSION_KEY = 'checkmate_session';

export function AuthProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<AuthState>({ user: null, loading: true });

    /* Hydrate from localStorage */
    useEffect(() => {
        const stored = localStorage.getItem(SESSION_KEY);
        if (stored) {
            try {
                setState({ user: JSON.parse(stored), loading: false });
            } catch {
                localStorage.removeItem(SESSION_KEY);
                setState({ user: null, loading: false });
            }
        } else {
            setState({ user: null, loading: false });
        }
    }, []);

    const login = useCallback(async (username: string, password: string) => {
        /* 1. Authenticate against the accounts table */
        const { data: account, error } = await supabase
            .from('accounts')
            .select('*')
            .eq('username', username)
            .eq('password', password)
            .eq('is_active', true)
            .single();

        if (error || !account) {
            throw new Error('Invalid username or password');
        }

        const acct = account as Account;
        let profileId = acct.id;
        let fullName = username;

        /* 2. Fetch role-specific profile */
        if (acct.role === 'registrar') {
            const { data } = await supabase
                .from('registrars')
                .select('id, full_name')
                .eq('account_id', acct.id)
                .single();
            if (data) {
                profileId = data.id;
                fullName = data.full_name;
            }
        } else if (acct.role === 'teacher') {
            const { data } = await supabase
                .from('teachers')
                .select('id, full_name')
                .eq('account_id', acct.id)
                .single();
            if (data) {
                profileId = data.id;
                fullName = data.full_name;
            }
        } else if (acct.role === 'student') {
            const { data } = await supabase
                .from('students')
                .select('id, full_name')
                .eq('account_id', acct.id)
                .single();
            if (data) {
                profileId = data.id;
                fullName = data.full_name;
            }
        }

        const sessionUser: SessionUser = { account: acct, profileId, fullName };
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
        setState({ user: sessionUser, loading: false });
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem(SESSION_KEY);
        setState({ user: null, loading: false });
    }, []);

    return (
        <AuthContext.Provider value={{ ...state, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}

export function useRequireRole(role: Role) {
    const { user } = useAuth();
    if (!user || user.account.role !== role) {
        throw new Error(`Access denied – requires ${role} role`);
    }
    return user;
}
