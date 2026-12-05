import { useState, useEffect } from 'react';
import { BarChart2, CheckCircle, Clock, ListTodo, AlertTriangle } from 'lucide-react';
import api from '../services/api';

export default function Analytics() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        api.get('/tasks')
            .then(res => {
                const data = res.data;
                const list = Array.isArray(data) ? data : data.tasks || data.data || [];
                setTasks(Array.isArray(list) ? list : []);
            })
            .catch(err => setError(err.response?.data?.message || 'Failed to load analytics.'))
            .finally(() => setLoading(false));
    }, []);

    const total = tasks.length;
    const todo = tasks.filter(t => t.status === 'To do').length;
    const doing = tasks.filter(t => t.status === 'Doing').length;
    const done = tasks.filter(t => t.status === 'Done').length;

    const low = tasks.filter(t => t.priority === 'Low').length;
    const medium = tasks.filter(t => t.priority === 'Medium').length;
    const high = tasks.filter(t => t.priority === 'High').length;
    const urgent = tasks.filter(t => t.priority === 'Urgent').length;

    const completionRate = total ? Math.round((done / total) * 100) : 0;

    const overdue = tasks.filter(t => {
        if (!t.dueDate || t.status === 'Done') return false;
        return new Date(t.dueDate) < new Date();
    }).length;

    const bar = (count) => {
        const pct = total ? Math.round((count / total) * 100) : 0;
        return { pct, label: `${count} (${pct}%)` };
    };

    if (loading) return <div className="app-layout"><div className="empty-state"><p>Loading analytics...</p></div></div>;

    return (
        <div className="app-layout">
            <div className="page-header">
                <h2 className="page-title"><BarChart2 size={22} style={{ marginRight: 8 }} />Analytics</h2>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="task-stats">
                <div className="stat-card">
                    <div className="stat-icon stat-purple"><ListTodo size={22} /></div>
                    <div><p>Total tasks</p><h3>{total}</h3></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon stat-green"><CheckCircle size={22} /></div>
                    <div><p>Completed</p><h3>{done}</h3></div>
                    <span className="stat-caption">{completionRate}% rate</span>
                </div>
                <div className="stat-card">
                    <div className="stat-icon stat-orange"><AlertTriangle size={22} /></div>
                    <div><p>Overdue</p><h3>{overdue}</h3></div>
                </div>
            </div>

            <div className="analytics-grid">
                <div className="task-section">
                    <h3 className="section-label">Tasks by Status</h3>
                    <div className="analytics-bars">
                        {[
                            { label: 'To do', count: todo, color: '#7565ed' },
                            { label: 'Doing', count: doing, color: '#df9142' },
                            { label: 'Done', count: done, color: '#269b70' }
                        ].map(item => {
                            const { pct, label: valLabel } = bar(item.count);
                            return (
                                <div key={item.label} className="bar-row">
                                    <span className="bar-label">{item.label}</span>
                                    <div className="bar-track">
                                        <div className="bar-fill" style={{ width: `${pct}%`, background: item.color }} />
                                    </div>
                                    <span className="bar-value">{valLabel}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="task-section">
                    <h3 className="section-label">Tasks by Priority</h3>
                    <div className="analytics-bars">
                        {[
                            { label: 'Low', count: low, color: '#27815f' },
                            { label: 'Medium', count: medium, color: '#7960c9' },
                            { label: 'High', count: high, color: '#c47c27' },
                            { label: 'Urgent', count: urgent, color: '#c64d5a' }
                        ].map(item => {
                            const { pct, label: valLabel } = bar(item.count);
                            return (
                                <div key={item.label} className="bar-row">
                                    <span className="bar-label">{item.label}</span>
                                    <div className="bar-track">
                                        <div className="bar-fill" style={{ width: `${pct}%`, background: item.color }} />
                                    </div>
                                    <span className="bar-value">{valLabel}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="task-section" style={{ marginTop: 0 }}>
                <h3 className="section-label">Completion Progress</h3>
                <div className="completion-bar-wrap">
                    <div className="completion-bar-track">
                        <div className="completion-bar-fill" style={{ width: `${completionRate}%` }} />
                    </div>
                    <span className="completion-label">{completionRate}% complete</span>
                </div>
                <div className="completion-legend">
                    <span><span className="legend-dot" style={{ background: '#7565ed' }}></span> To do: {todo}</span>
                    <span><span className="legend-dot" style={{ background: '#df9142' }}></span> Doing: {doing}</span>
                    <span><span className="legend-dot" style={{ background: '#269b70' }}></span> Done: {done}</span>
                </div>
            </div>
        </div>
    );
}
