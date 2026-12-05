import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Sparkles, LayoutDashboard, BarChart2,
    Settings, Shield, LogOut
} from 'lucide-react';

export default function Sidebar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <aside className="sidebar">
            <div className="brand sidebar-brand">
                <div className="brand-icon"><Sparkles size={23} /></div>
                <h1>PulseWorks <span>AI</span></h1>
            </div>

            <div className="sidebar-label">WORKSPACE</div>

            <nav>
                <NavLink to="/dashboard" className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
                    <LayoutDashboard size={19} /> Tasks
                </NavLink>
                <NavLink to="/analytics" className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
                    <BarChart2 size={19} /> Analytics
                </NavLink>
                <NavLink to="/settings" className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
                    <Settings size={19} /> Settings
                </NavLink>
                {user?.role === 'admin' && (
                    <NavLink to="/admin" className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
                        <Shield size={19} /> Admin
                    </NavLink>
                )}
            </nav>

            <div className="sidebar-bottom">
                <div className="sidebar-user">
                    <div className="avatar">{user?.name?.charAt(0).toUpperCase()}</div>
                    <div className="sidebar-user-details">
                        <strong>{user?.name}</strong>
                        <small>{user?.role}</small>
                    </div>
                </div>
                <button className="logout-button" onClick={handleLogout}>
                    <LogOut size={19} /> Logout
                </button>
            </div>
        </aside>
    );
}
