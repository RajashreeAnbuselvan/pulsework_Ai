import { useState, useEffect } from 'react';
import { Shield, Users, RefreshCw } from 'lucide-react';
import api from '../services/api';
import { format } from 'date-fns';

export default function Admin() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const loadUsers = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await api.get('/auth/users');
            const data = res.data;
            setUsers(data.users || []);
        } catch (err) {
            if (err.response?.status === 403) {
                setError('Access denied. Admin only.');
            } else {
                setError(err.response?.data?.message || 'Failed to load users.');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadUsers(); }, []);

    const handleRoleChange = async (userId, newRole) => {
        setMessage('');
        setError('');
        try {
            await api.put(`/auth/users/${userId}/role`, { role: newRole });
            setMessage('User role updated.');
            await loadUsers();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update role.');
        }
    };

    return (
        <div className="app-layout">
            <div className="page-header">
                <h2 className="page-title"><Shield size={20} style={{ marginRight: 8 }} />Admin</h2>
                <button className="secondary-button" onClick={loadUsers} disabled={loading}>
                    <RefreshCw size={15} /> Refresh
                </button>
            </div>

            {error && <div className="error-message">{error}</div>}
            {message && <div className="success-message">{message}</div>}

            <div className="task-section">
                <h3 className="section-label"><Users size={15} /> User Management</h3>

                {loading ? (
                    <div className="empty-state">
                        <RefreshCw className="loading-icon" size={22} />
                        <p>Loading users...</p>
                    </div>
                ) : users.length === 0 ? (
                    <div className="empty-state"><p>No users found.</p></div>
                ) : (
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Joined</th>
                                    <th>Change Role</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(u => (
                                    <tr key={u._id}>
                                        <td>{u.name}</td>
                                        <td>{u.email}</td>
                                        <td>
                                            <span className={`role-badge role-${u.role}`}>{u.role}</span>
                                        </td>
                                        <td>{u.createdAt ? format(new Date(u.createdAt), 'dd MMM yyyy') : '—'}</td>
                                        <td>
                                            <select
                                                value={u.role}
                                                onChange={e => handleRoleChange(u._id, e.target.value)}
                                                className="role-select"
                                            >
                                                <option value="member">member</option>
                                                <option value="admin">admin</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
