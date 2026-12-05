import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import DevBanner from '../components/DevBanner';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(form);
            navigate('/dashboard');
        } catch (err) {
            const msg = err.response?.data?.message || '';
            setError(msg.includes('Invalid') ? 'Invalid email or password' : (msg || 'Login failed. Please try again.'));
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
                        <p className="eyebrow">WELCOME BACK</p>
                        <h2>Sign in to your workspace</h2>
                        <p>Manage your work smarter with AI.</p>
                    </div>
                    {error && <div className="error-message">{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <label>Email address</label>
                        <div className="input-wrapper">
                            <Mail size={18} />
                            <input type="email" placeholder="Enter your email" value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                        </div>
                        <label>Password</label>
                        <div className="input-wrapper">
                            <Lock size={18} />
                            <input type="password" placeholder="Enter your password" value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                        </div>
                        <button className="primary-button" disabled={loading}>
                            {loading ? 'Signing in...' : 'Sign In'}
                            {!loading && <ArrowRight size={18} />}
                        </button>
                    </form>
                    <p className="auth-footer">
                        Don't have an account? <Link to="/register"> Create account</Link>
                    </p>
                </div>
            </div>
        </>
    );
}
