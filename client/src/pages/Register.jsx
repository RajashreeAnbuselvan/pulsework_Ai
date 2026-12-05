import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, User, Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import DevBanner from '../components/DevBanner';

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register(form);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <DevBanner />
            <div className="auth-page">
                <div className="auth-card">
                    <div className="brand">
                        <div className="brand-icon"><Sparkles size={25} /></div>
                        <h1>PulseWorks <span>AI</span></h1>
                    </div>
                    <div className="auth-heading">
                        <p className="eyebrow">GET STARTED</p>
                        <h2>Create your account</h2>
                        <p>Start managing your projects intelligently.</p>
                    </div>
                    {error && <div className="error-message">{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <label>Full name</label>
                        <div className="input-wrapper">
                            <User size={18} />
                            <input type="text" placeholder="Enter your name" value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                minLength={2} maxLength={50} required />
                        </div>
                        <label>Email address</label>
                        <div className="input-wrapper">
                            <Mail size={18} />
                            <input type="email" placeholder="Enter your email" value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                        </div>
                        <label>Password</label>
                        <div className="input-wrapper">
                            <Lock size={18} />
                            <input type="password" placeholder="Create a strong password" value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                        </div>
                        <button className="primary-button" disabled={loading}>
                            {loading ? 'Creating account...' : 'Create Account'}
                            {!loading && <ArrowRight size={18} />}
                        </button>
                    </form>
                    <p className="auth-footer">
                        Already registered? <Link to="/login"> Sign in</Link>
                    </p>
                </div>
            </div>
        </>
    );
}
