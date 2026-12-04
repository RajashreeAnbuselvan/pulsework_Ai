
import { useEffect, useState } from 'react';
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    Link,
    useNavigate
} from 'react-router-dom';

import {
    LayoutDashboard,
    Sparkles,
    LogOut,
    Mail,
    Lock,
    User,
    ArrowRight,
    Plus,
    Trash2,
    Edit,
    CheckCircle,
    Clock,
    ListTodo,
    WandSparkles,
    RefreshCw,
    X,
    Paperclip
} from 'lucide-react';

import { AuthProvider, useAuth } from './context/AuthContext';
import api from './services/api';
import './App.css';

// PROTECTED ROUTE
function ProtectedRoute({ children }) {
    const token = localStorage.getItem('pulseworks_token');
    return token ? children : <Navigate to="/login" replace />;
}

// LOGIN PAGE
function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: '',
        password: ''
    });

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
            setError(
                err.response?.data?.message ||
                'Login failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="brand">
                    <div className="brand-icon">
                        <Sparkles size={25} />
                    </div>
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
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={form.email}
                            onChange={(e) =>
                                setForm({ ...form, email: e.target.value })
                            }
                            required
                        />
                    </div>

                    <label>Password</label>
                    <div className="input-wrapper">
                        <Lock size={18} />
                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={form.password}
                            onChange={(e) =>
                                setForm({ ...form, password: e.target.value })
                            }
                            required
                        />
                    </div>

                    <button className="primary-button" disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign In'}
                        {!loading && <ArrowRight size={18} />}
                    </button>
                </form>

                <p className="auth-footer">
                    Don't have an account?
                    <Link to="/register"> Create account</Link>
                </p>
            </div>
        </div>
    );
}

// REGISTER PAGE
function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: ''
    });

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
            setError(
                err.response?.data?.message ||
                'Registration failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="brand">
                    <div className="brand-icon">
                        <Sparkles size={25} />
                    </div>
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
                        <input
                            type="text"
                            placeholder="Enter your name"
                            value={form.name}
                            onChange={(e) =>
                                setForm({ ...form, name: e.target.value })
                            }
                            minLength={2}
                            maxLength={50}
                            required
                        />
                    </div>

                    <label>Email address</label>
                    <div className="input-wrapper">
                        <Mail size={18} />
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={form.email}
                            onChange={(e) =>
                                setForm({ ...form, email: e.target.value })
                            }
                            required
                        />
                    </div>

                    <label>Password</label>
                    <div className="input-wrapper">
                        <Lock size={18} />
                        <input
                            type="password"
                            placeholder="Create a strong password"
                            value={form.password}
                            onChange={(e) =>
                                setForm({ ...form, password: e.target.value })
                            }
                            required
                        />
                    </div>

                    <button className="primary-button" disabled={loading}>
                        {loading ? 'Creating account...' : 'Create Account'}
                        {!loading && <ArrowRight size={18} />}
                    </button>
                </form>

                <p className="auth-footer">
                    Already registered?
                    <Link to="/login"> Sign in</Link>
                </p>
            </div>
        </div>
    );
}

// DASHBOARD
function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [uploadingTaskId, setUploadingTaskId] = useState(null);

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [editingId, setEditingId] = useState(null);

    const emptyForm = {
        title: '',
        description: '',
        priority: 'Medium',
        status: 'To do',
        dueDate: ''
    };

    const [form, setForm] = useState(emptyForm);

    // NAVIGATION
    const scrollToDashboard = () => {
        document.getElementById('dashboard-top')?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    };

    const scrollToTasks = () => {
        document.getElementById('all-tasks')?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // FETCH TASKS
    const loadTasks = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await api.get('/tasks');
            const result = response.data;

            const taskList = Array.isArray(result)
                ? result
                : result.tasks ||
                  result.data?.tasks ||
                  result.data ||
                  [];

            setTasks(Array.isArray(taskList) ? taskList : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load tasks.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTasks();
    }, []);

    // FORM CHANGE
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // CREATE / UPDATE TASK
    const handleSaveTask = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError('');
        setMessage('');

        try {
            if (editingId) {
                await api.put(`/tasks/${editingId}`, form);
                setMessage('Task updated successfully.');
            } else {
                await api.post('/tasks', form);
                setMessage('Task created successfully.');
            }

            setForm(emptyForm);
            setEditingId(null);
            await loadTasks();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to save task.'
            );
        } finally {
            setSaving(false);
        }
    };

    // EDIT TASK
    const handleEdit = (task) => {
        setEditingId(task._id);

        setForm({
            title: task.title || '',
            description: task.description || '',
            priority: task.priority || 'Medium',
            status: task.status || 'To do',
            dueDate: task.dueDate
                ? new Date(task.dueDate).toISOString().slice(0, 10)
                : ''
        });

        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // DELETE TASK
    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this task?')) {
            return;
        }

        setError('');
        setMessage('');

        try {
            await api.delete(`/tasks/${id}`);
            setMessage('Task deleted successfully.');
            await loadTasks();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to delete task.'
            );
        }
    };

    // UPDATE STATUS
    const handleStatusChange = async (task, status) => {
        setError('');
        setMessage('');

        try {
            await api.put(`/tasks/${task._id}`, {
                status,
                title: task.title,
                description: task.description,
                priority: task.priority,
                dueDate: task.dueDate
            });

            setMessage('Task status updated.');
            await loadTasks();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to update task status.'
            );
        }
    };

    // GEMINI DESCRIPTION
    const generateDescription = async () => {
        if (!form.title.trim()) {
            setError('Enter a task title before generating a description.');
            return;
        }

        setGenerating(true);
        setError('');
        setMessage('');

        try {
            const response = await api.post(
                '/ai/generate-description',
                { title: form.title }
            );

            setForm((previous) => ({
                ...previous,
                description:
                    response.data.description || previous.description
            }));

            setMessage('AI description generated successfully.');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'AI description generation failed.'
            );
        } finally {
            setGenerating(false);
        }
    };

    // UPLOAD ATTACHMENT
    const handleAttachmentUpload = async (taskId, e) => {
        const file = e.target.files[0];
        if (!file) return;

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp',
            'application/pdf'
        ];

        if (!allowedTypes.includes(file.type)) {
            setError('Only JPG, PNG, WEBP and PDF files are allowed.');
            e.target.value = '';
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setError('File size must not exceed 10 MB.');
            e.target.value = '';
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        setUploadingTaskId(taskId);
        setError('');
        setMessage('');

        try {
            await api.post(
                `/tasks/${taskId}/attachments`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            setMessage('Attachment uploaded successfully.');
            await loadTasks();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Attachment upload failed.'
            );
        } finally {
            setUploadingTaskId(null);
            e.target.value = '';
        }
    };

    // DELETE ATTACHMENT
    const handleDeleteAttachment = async (taskId, attachmentId) => {
        if (!window.confirm('Delete this attachment?')) return;

        setError('');
        setMessage('');

        try {
            await api.delete(
                `/tasks/${taskId}/attachments/${attachmentId}`
            );

            setMessage('Attachment deleted successfully.');
            await loadTasks();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to delete attachment.'
            );
        }
    };

    // STATISTICS
    const completedCount = tasks.filter(
        (task) => task.status === 'Done'
    ).length;

    const pendingCount = tasks.filter(
        (task) => task.status !== 'Done'
    ).length;

    const completionRate = tasks.length
        ? Math.round((completedCount / tasks.length) * 100)
        : 0;

    return (
        <div className="dashboard">

            {/* SIDEBAR */}
            <aside className="sidebar">
                <div className="brand sidebar-brand">
                    <div className="brand-icon">
                        <Sparkles size={23} />
                    </div>
                    <h1>PulseWorks <span>AI</span></h1>
                </div>

                <div className="sidebar-label">WORKSPACE</div>

                <nav>
                    <button
                        type="button"
                        className="nav-item active"
                        onClick={scrollToDashboard}
                    >
                        <LayoutDashboard size={19} />
                        Dashboard
                    </button>

                    <button
                        type="button"
                        className="nav-item"
                        onClick={scrollToTasks}
                    >
                        <ListTodo size={19} />
                        Task Management
                    </button>
                </nav>

                <div className="sidebar-bottom">
                    <div className="sidebar-user">
                        <div className="avatar">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="sidebar-user-details">
                            <strong>{user?.name}</strong>
                            <small>{user?.role}</small>
                        </div>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        <LogOut size={19} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="dashboard-main">

                {/* DASHBOARD TOP */}
                <div id="dashboard-top" className="scroll-target">
                    <header className="dashboard-header">
                        <div>
                            <p className="eyebrow">YOUR WORKSPACE</p>
                            <h2>Overview</h2>
                        </div>

                        <div className="user-info">
                            <div className="avatar">
                                {user?.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <strong>{user?.name}</strong>
                                <small>{user?.role}</small>
                            </div>
                        </div>
                    </header>

                    {/* WELCOME */}
                    <section className="welcome-section">
                        <div className="welcome-content">
                            <span className="welcome-tag">
                                <Sparkles size={14} /> SMART WORKSPACE
                            </span>
                            <h1>Let's make today productive.</h1>
                            <p>
                                Organize your work, track progress and let AI
                                help you move faster.
                            </p>
                            <button
                                className="welcome-button"
                                onClick={scrollToTasks}
                            >
                                Explore your tasks
                                <ArrowRight size={17} />
                            </button>
                        </div>

                        <div className="welcome-art">
                            <div className="art-orbit orbit-one"></div>
                            <div className="art-orbit orbit-two"></div>
                            <div className="art-core">
                                <Sparkles size={48} />
                            </div>
                        </div>
                    </section>

                    {/* STATISTICS */}
                    <section className="task-stats">
                        <div className="stat-card">
                            <div className="stat-icon stat-purple">
                                <ListTodo size={22} />
                            </div>
                            <div>
                                <p>Total tasks</p>
                                <h3>{tasks.length}</h3>
                            </div>
                            <span className="stat-caption">In workspace</span>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon stat-orange">
                                <Clock size={22} />
                            </div>
                            <div>
                                <p>In progress</p>
                                <h3>{pendingCount}</h3>
                            </div>
                            <span className="stat-caption">Still to complete</span>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon stat-green">
                                <CheckCircle size={22} />
                            </div>
                            <div>
                                <p>Completed</p>
                                <h3>{completedCount}</h3>
                            </div>
                            <span className="stat-caption">
                                {completionRate}% completion rate
                            </span>
                        </div>
                    </section>
                </div>

                {/* NOTIFICATIONS */}
                {error && <div className="error-message">{error}</div>}
                {message && <div className="success-message">{message}</div>}

                {/* CREATE TASK */}
                <section className="task-section create-task-section">
                    <div className="section-heading">
                        <div>
                            <p className="eyebrow">GET THINGS DONE</p>
                            <h2>{editingId ? 'Update your task' : 'Create a task'}</h2>
                            <p className="section-subtitle">
                                Turn your next idea into an actionable task.
                            </p>
                        </div>

                        {editingId && (
                            <button
                                type="button"
                                className="secondary-button"
                                onClick={() => {
                                    setEditingId(null);
                                    setForm(emptyForm);
                                }}
                            >
                                <X size={16} /> Cancel
                            </button>
                        )}
                    </div>

                    <form className="task-form" onSubmit={handleSaveTask}>
                        <label>Task title</label>
                        <input
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="e.g. Build the project dashboard"
                            required
                        />

                        <div className="description-heading">
                            <label>Task description</label>
                            <button
                                type="button"
                                className="ai-button"
                                onClick={generateDescription}
                                disabled={generating}
                            >
                                <WandSparkles size={16} />
                                {generating ? 'Generating...' : 'Generate with AI'}
                            </button>
                        </div>

                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Add details about what needs to be done..."
                            rows="4"
                        />

                        <div className="task-form-grid">
                            <div>
                                <label>Priority</label>
                                <select
                                    name="priority"
                                    value={form.priority}
                                    onChange={handleChange}
                                >
                                    <option>Low</option>
                                    <option>Medium</option>
                                    <option>High</option>
                                    <option>Urgent</option>
                                </select>
                            </div>

                            <div>
                                <label>Status</label>
                                <select
                                    name="status"
                                    value={form.status}
                                    onChange={handleChange}
                                >
                                    <option>To do</option>
                                    <option>Doing</option>
                                    <option>Done</option>
                                </select>
                            </div>

                            <div>
                                <label>Due date</label>
                                <input
                                    type="date"
                                    name="dueDate"
                                    value={form.dueDate}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <button
                            className="primary-button task-submit"
                            disabled={saving}
                        >
                            {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Task'}
                            {!saving && <Plus size={18} />}
                        </button>
                    </form>
                </section>

                {/* ALL TASKS */}
                <section className="task-section all-tasks-section" id="all-tasks">
                    <div className="section-heading">
                        <div>
                            <p className="eyebrow">YOUR WORK, ORGANIZED</p>
                            <h2>All tasks</h2>
                            <p className="section-subtitle">
                                Keep track of everything on your plate.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="secondary-button"
                            onClick={loadTasks}
                            disabled={loading}
                        >
                            <RefreshCw size={16} />
                            Refresh
                        </button>
                    </div>

                    {loading ? (
                        <div className="empty-state">
                            <RefreshCw className="loading-icon" size={24} />
                            <p>Loading your tasks...</p>
                        </div>
                    ) : tasks.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">
                                <ListTodo size={28} />
                            </div>
                            <h3>No tasks yet</h3>
                            <p>Create your first task to get started.</p>
                        </div>
                    ) : (
                        <div className="task-list">
                            {tasks.map((task) => (
                                <article className="task-card" key={task._id}>
                                    <div className="task-card-top">
                                        <div className="task-title-area">
                                            <h3>{task.title}</h3>
                                            <p>
                                                {task.description ||
                                                    'No description provided.'}
                                            </p>
                                        </div>

                                        <span
                                            className={`priority-badge ${task.priority?.toLowerCase()}`}
                                        >
                                            {task.priority}
                                        </span>
                                    </div>

                                    <div className="attachment-section">
                                        <h4>
                                            <Paperclip size={15} />
                                            Attachments
                                        </h4>

                                        {task.attachments?.length > 0 && (
                                            <div className="attachment-list">
                                                {task.attachments.map((attachment) => (
                                                    <div
                                                        className="attachment-item"
                                                        key={attachment._id}
                                                    >
                                                        <a
                                                            href={attachment.url}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                        >
                                                            📎 {attachment.originalName}
                                                        </a>

                                                        <button
                                                            type="button"
                                                            className="icon-button delete"
                                                            title="Delete attachment"
                                                            onClick={() =>
                                                                handleDeleteAttachment(
                                                                    task._id,
                                                                    attachment._id
                                                                )
                                                            }
                                                        >
                                                            <Trash2 size={15} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        <label className="upload-button">
                                            {uploadingTaskId === task._id
                                                ? 'Uploading...'
                                                : '+ Add attachment'}
                                            <input
                                                type="file"
                                                accept=".jpg,.jpeg,.png,.webp,.pdf"
                                                disabled={uploadingTaskId === task._id}
                                                onChange={(e) =>
                                                    handleAttachmentUpload(task._id, e)
                                                }
                                                hidden
                                            />
                                        </label>

                                        <small>JPG, PNG, WEBP or PDF · Maximum 10 MB</small>
                                    </div>

                                    <div className="task-card-bottom">
                                        <div className="task-meta">
                                            <span className={`task-status status-${task.status?.toLowerCase().replace(/\s+/g, '-')}`}>
                                                {task.status}
                                            </span>

                                            {task.dueDate && (
                                                <span className="due-date">
                                                    Due: {new Date(task.dueDate).toLocaleDateString()}
                                                </span>
                                            )}
                                        </div>

                                        <div className="task-actions">
                                            <select
                                                aria-label="Change task status"
                                                value={task.status}
                                                onChange={(e) =>
                                                    handleStatusChange(task, e.target.value)
                                                }
                                            >
                                                <option>To do</option>
                                                <option>Doing</option>
                                                <option>Done</option>
                                            </select>

                                            <button
                                                type="button"
                                                className="icon-button"
                                                title="Edit task"
                                                onClick={() => handleEdit(task)}
                                            >
                                                <Edit size={17} />
                                            </button>

                                            <button
                                                type="button"
                                                className="icon-button delete"
                                                title="Delete task"
                                                onClick={() => handleDelete(task._id)}
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

// ROUTES
function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

// MAIN APP
function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
