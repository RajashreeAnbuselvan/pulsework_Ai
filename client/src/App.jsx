import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import DevBanner from './components/DevBanner';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import TaskForm from './pages/TaskForm';
import TaskDetail from './pages/TaskDetail';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import Admin from './pages/Admin';
import './App.css';

function ProtectedRoute({ children, adminOnly = false }) {
    const { user, sessionVerified } = useAuth();
    const location = useLocation();
    const token = localStorage.getItem('pulseworks_token');

    // Wait until the server has verified the session before making access decisions
    if (!sessionVerified) {
        return (
            <div className="session-loading">
                <div className="session-spinner"></div>
            </div>
        );
    }

    if (!token || !user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Role is always sourced from the server via AuthContext (see AuthContext.jsx useEffect)
    if (adminOnly && user.role !== 'admin') {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}

function AppLayout({ children }) {
    return (
        <>
            <DevBanner />
            <div className="dashboard">
                <Sidebar />
                <main className="dashboard-main">
                    {children}
                </main>
            </div>
        </>
    );
}

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/dashboard" element={
                <ProtectedRoute>
                    <AppLayout><Dashboard /></AppLayout>
                </ProtectedRoute>
            } />

            <Route path="/tasks/new" element={
                <ProtectedRoute>
                    <AppLayout><TaskForm /></AppLayout>
                </ProtectedRoute>
            } />

            <Route path="/tasks/:id" element={
                <ProtectedRoute>
                    <AppLayout><TaskDetail /></AppLayout>
                </ProtectedRoute>
            } />

            <Route path="/tasks/:id/edit" element={
                <ProtectedRoute>
                    <AppLayout><TaskForm /></AppLayout>
                </ProtectedRoute>
            } />

            <Route path="/analytics" element={
                <ProtectedRoute>
                    <AppLayout><Analytics /></AppLayout>
                </ProtectedRoute>
            } />

            <Route path="/settings" element={
                <ProtectedRoute>
                    <AppLayout><Settings /></AppLayout>
                </ProtectedRoute>
            } />

            <Route path="/admin" element={
                <ProtectedRoute adminOnly>
                    <AppLayout><Admin /></AppLayout>
                </ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
        </BrowserRouter>
    );
}
