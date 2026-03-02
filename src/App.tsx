import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';

/* Registrar pages */
import RegistrarDashboard from './pages/registrar/Dashboard';
import TeachersPage from './pages/registrar/Teachers';
import StudentsPage from './pages/registrar/Students';
import SubjectsPage from './pages/registrar/Subjects';
import EnrollmentsPage from './pages/registrar/Enrollments';

/* Teacher pages */
import TeacherDashboard from './pages/teacher/Dashboard';
import TeacherAttendance from './pages/teacher/Attendance';

/* Student pages */
import StudentDashboard from './pages/student/Dashboard';
import StudentAttendance from './pages/student/Attendance';

import type { Role } from './types';
import type { ReactNode } from 'react';

function RoleGuard({ role, children }: { role: Role; children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.account.role !== role) return <Navigate to={`/${user.account.role}`} replace />;
  return <>{children}</>;
}

function AuthRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={`/${user.account.role}`} replace />;
  return <Navigate to="/login" replace />;
}

function LoginGuard() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={`/${user.account.role}`} replace />;
  return <Login />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginGuard />} />

          {/* Registrar */}
          <Route path="/registrar" element={<RoleGuard role="registrar"><Layout /></RoleGuard>}>
            <Route index element={<RegistrarDashboard />} />
            <Route path="teachers" element={<TeachersPage />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="subjects" element={<SubjectsPage />} />
            <Route path="enrollments" element={<EnrollmentsPage />} />
          </Route>

          {/* Teacher */}
          <Route path="/teacher" element={<RoleGuard role="teacher"><Layout /></RoleGuard>}>
            <Route index element={<TeacherDashboard />} />
            <Route path="attendance" element={<TeacherAttendance />} />
          </Route>

          {/* Student */}
          <Route path="/student" element={<RoleGuard role="student"><Layout /></RoleGuard>}>
            <Route index element={<StudentDashboard />} />
            <Route path="attendance" element={<StudentAttendance />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<AuthRedirect />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
