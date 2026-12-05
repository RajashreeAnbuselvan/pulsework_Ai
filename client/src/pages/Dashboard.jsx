import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, RefreshCw, ListTodo, Clock, CheckCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { format } from 'date-fns';

const STATUS_TABS = ['All', 'To do', 'Doing', 'Done'];

function formatDueDate(date) {
    if (!date) return null;
    return 'Due ' + format(new Date(date), 'dd-MMM');
}

function TaskCard({ task, onClick }) {
    const priorityClass = task.priority?.toLowerCase();
    return (
        <article className="task-card task-card-clickable" onClick={() => onClick(task._id)}>
            <div className="task-card-top">
                <div className="task-title-area">
                    <h3>{task.title}</h3>
                </div>
                <span className={`priority-badge ${priorityClass}`}>{task.priority}</span>
            </div>
            <div className="task-card-bottom" style={{ marginTop: 12 }}>
                <div className="task-meta">
                    <span className={`task-status status-${task.status?.toLowerCase().replace(/\s+/g, '-')}`}>
                        {task.status}
                    </span>
                    {task.dueDate && (
                        <span className="due-date">{formatDueDate(task.dueDate)}</span>
                    )}
                </div>
            </div>
        </article>
    );
}

export default function Dashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('All');

    const loadTasks = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await api.get('/tasks');
            const data = res.data;
            const list = Array.isArray(data) ? data : data.tasks || data.data?.tasks || data.data || [];
            setTasks(Array.isArray(list) ? list : []);
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to load tasks.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadTasks(); }, []);

    const filtered = activeTab === 'All' ? tasks : tasks.filter(t => t.status === activeTab);

    const completedCount = tasks.filter(t => t.status === 'Done').length;
    const pendingCount = tasks.filter(t => t.status !== 'Done').length;
    const completionRate = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

    // Activity feed: last 8 tasks sorted by updatedAt
    const activity = [...tasks]
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 8);

    return (
        <div className="app-layout">
            <div className="page-header">
                <h2 className="page-title">Tasks</h2>
                <button className="primary-button new-task-btn" onClick={() => navigate('/tasks/new')}>
                    <Plus size={17} /> New Task
                </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="task-stats">
                <div className="stat-card">
                    <div className="stat-icon stat-purple"><ListTodo size={22} /></div>
                    <div><p>Total tasks</p><h3>{tasks.length}</h3></div>
                    <span className="stat-caption">In workspace</span>
                </div>
                <div className="stat-card">
                    <div className="stat-icon stat-orange"><Clock size={22} /></div>
                    <div><p>In progress</p><h3>{pendingCount}</h3></div>
                    <span className="stat-caption">Still to complete</span>
                </div>
                <div className="stat-card">
                    <div className="stat-icon stat-green"><CheckCircle size={22} /></div>
                    <div><p>Completed</p><h3>{completedCount}</h3></div>
                    <span className="stat-caption">{completionRate}% completion rate</span>
                </div>
            </div>

            <div className="dashboard-body">
                <div className="tasks-panel">
                    <div className="status-tabs">
                        {STATUS_TABS.map(tab => (
                            <button
                                key={tab}
                                className={'tab-btn' + (activeTab === tab ? ' tab-active' : '')}
                                onClick={() => setActiveTab(tab)}
                            >
                                {tab}
                                <span className="tab-count">
                                    {tab === 'All' ? tasks.length : tasks.filter(t => t.status === tab).length}
                                </span>
                            </button>
                        ))}
                    </div>

                    {loading ? (
                        <div className="empty-state">
                            <RefreshCw className="loading-icon" size={24} />
                            <p>Loading tasks...</p>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon"><ListTodo size={28} /></div>
                            <h3>No tasks</h3>
                            <p>{activeTab === 'All' ? 'Create your first task to get started.' : `No tasks with status "${activeTab}".`}</p>
                        </div>
                    ) : (
                        <div className="task-grid">
                            {filtered.map(task => (
                                <TaskCard key={task._id} task={task} onClick={(id) => navigate(`/tasks/${id}`)} />
                            ))}
                        </div>
                    )}
                </div>

                <aside className="activity-feed">
                    <h3 className="feed-title">
                        <Sparkles size={15} /> Activity
                    </h3>
                    {activity.length === 0 ? (
                        <p className="feed-empty">No activity yet.</p>
                    ) : (
                        <ul className="feed-list">
                            {activity.map(task => (
                                <li key={task._id} className="feed-item" onClick={() => navigate(`/tasks/${task._id}`)}>
                                    <span className={`feed-dot dot-${task.status?.toLowerCase().replace(/\s+/g, '-')}`}></span>
                                    <div className="feed-info">
                                        <span className="feed-task-title">{task.title}</span>
                                        <span className="feed-meta">
                                            {task.status} &middot; {format(new Date(task.updatedAt), 'dd MMM')}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </aside>
            </div>
        </div>
    );
}
