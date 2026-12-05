import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Settings as SettingsIcon, User, Lock } from 'lucide-react';
import api from '../services/api';

export default function Settings() {
    const { user, updateUser } = useAuth();

    const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
    const [profileMsg, setProfileMsg] = useState('');
    const [profileErr, setProfileErr] = useState('');
    const [savingProfile, setSavingProfile] = useState(false);

    const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
    const [pwMsg, setPwMsg] = useState('');
    const [pwErr, setPwErr] = useState('');
    const [savingPw, setSavingPw] = useState(false);

    const handleProfileSave = async (e) => {
        e.preventDefault();
        setSavingProfile(true);
        setProfileMsg('');
        setProfileErr('');
        try {
            const res = await api.put('/auth/my-profile', profile);
            setProfileMsg('Profile updated successfully.');
            const updated = res.data.user;
            if (updated) {
                updateUser({ name: updated.name, email: updated.email });
            }
        } catch (err) {
            setProfileErr(err.response?.data?.message || 'Failed to update profile.');
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePasswordSave = async (e) => {
        e.preventDefault();
        setSavingPw(true);
        setPwMsg('');
        setPwErr('');
        try {
            await api.put('/auth/change-password', passwords);
            setPwMsg('Password changed. Please log in again.');
            setPasswords({ currentPassword: '', newPassword: '' });
        } catch (err) {
            setPwErr(err.response?.data?.message || 'Failed to change password.');
        } finally {
            setSavingPw(false);
        }
    };

    return (
        <div className="app-layout">
            <div className="page-header">
                <h2 className="page-title"><SettingsIcon size={20} style={{ marginRight: 8 }} />Settings</h2>
            </div>

            <div className="settings-grid">
                <div className="task-section">
                    <h3 className="section-label"><User size={15} /> Profile</h3>
                    {profileMsg && <div className="success-message">{profileMsg}</div>}
                    {profileErr && <div className="error-message">{profileErr}</div>}
                    <form className="task-form" onSubmit={handleProfileSave}>
                        <label>Full name</label>
                        <input
                            value={profile.name}
                            onChange={e => setProfile({ ...profile, name: e.target.value })}
                            minLength={2} maxLength={50} required
                        />
                        <label>Email address</label>
                        <input
                            type="email"
                            value={profile.email}
                            onChange={e => setProfile({ ...profile, email: e.target.value })}
                            required
                        />
                        <div style={{ marginTop: 8 }}>
                            <span className="settings-role-badge">Role: {user?.role}</span>
                        </div>
                        <button className="primary-button task-submit" disabled={savingProfile}>
                            {savingProfile ? 'Saving...' : 'Save Profile'}
                        </button>
                    </form>
                </div>

                <div className="task-section">
                    <h3 className="section-label"><Lock size={15} /> Change Password</h3>
                    {pwMsg && <div className="success-message">{pwMsg}</div>}
                    {pwErr && <div className="error-message">{pwErr}</div>}
                    <form className="task-form" onSubmit={handlePasswordSave}>
                        <label>Current password</label>
                        <input
                            type="password"
                            value={passwords.currentPassword}
                            onChange={e => setPasswords({ ...passwords, currentPassword: e.target.value })}
                            required
                        />
                        <label>New password</label>
                        <input
                            type="password"
                            value={passwords.newPassword}
                            onChange={e => setPasswords({ ...passwords, newPassword: e.target.value })}
                            required
                        />
                        <button className="primary-button task-submit" disabled={savingPw}>
                            {savingPw ? 'Saving...' : 'Change Password'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
