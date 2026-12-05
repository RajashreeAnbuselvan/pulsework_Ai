
import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('pulseworks_user')) || null;
        } catch {
            return null;
        }
    });
    const [sessionVerified, setSessionVerified] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('pulseworks_token');
        if (!token) {
            setSessionVerified(true);
            return;
        }
        api.get('/auth/me')
            .then(res => {
                const serverUser = res.data.user;
                // getMe now returns { id, name, email, role } — all strings
                // Use serverUser.id (string). Fall back to _id only for old responses.
                const merged = {
                    id: serverUser.id || serverUser._id,
                    name: serverUser.name,
                    email: serverUser.email,
                    role: serverUser.role
                };
                localStorage.setItem('pulseworks_user', JSON.stringify(merged));
                setUser(merged);
            })
            .catch(() => {
                localStorage.removeItem('pulseworks_token');
                localStorage.removeItem('pulseworks_user');
                setUser(null);
            })
            .finally(() => setSessionVerified(true));
    }, []);

    const saveSession = (token, userData) => {
        // userData from login/register already has id as string (safeUser())
        localStorage.setItem('pulseworks_token', token);
        localStorage.setItem('pulseworks_user', JSON.stringify(userData));
        setUser(userData);
    };

    const login = async (credentials) => {
        const response = await api.post('/auth/login', credentials);
        saveSession(response.data.token, response.data.user);
        return response.data;
    };

    const register = async (details) => {
        const response = await api.post('/auth/register', details);
        saveSession(response.data.token, response.data.user);
        return response.data;
    };

    const logout = () => {
        localStorage.removeItem('pulseworks_token');
        localStorage.removeItem('pulseworks_user');
        setUser(null);
    };

    const updateUser = (updates) => {
        const updated = { ...user, ...updates };
        localStorage.setItem('pulseworks_user', JSON.stringify(updated));
        setUser(updated);
    };

    return (
        <AuthContext.Provider value={{ user, sessionVerified, login, register, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used inside AuthProvider');
    return context;
};
