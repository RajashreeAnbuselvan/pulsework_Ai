
import { createContext, useContext, useState } from 'react';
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

    const saveSession = (token, userData) => {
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

    return (
        <AuthContext.Provider value={{ user, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used inside AuthProvider');
    }

    return context;
};
