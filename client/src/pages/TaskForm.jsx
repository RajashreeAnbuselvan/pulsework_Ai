import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { WandSparkles } from 'lucide-react';
import api from '../services/api';

function formatDateForInput(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d)) return '';
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${yyyy}-${mm}-${dd}`;
}

export default function TaskForm() {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEdit = Boolean(id);

    const emptyForm = { title: '', description: '', status: 'To do', priority: 'Medium', dueDate: '' };
    const [form, setForm] = useState(emptyForm);
    const [titleError, setTitleError] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [loading, setLoading] = useState(isEdit);

    useEffect(() => {
        if (!isEdit) return;
        api.get(`/tasks/${id}`)
            .then(res => {
                const t = res.data.task || res.data;
                setForm({
                    title: t.title || '',
                    description: t.description || '',
                    status: t.status || 'To do',
                    priority: t.priority || 'Medium',
                    dueDate: formatDateForInput(t.dueDate)
                });
            })
            .catch(() => setError('Failed to load task.'))
            .finally(() => setLoading(false));
    }, [id, isEdit]);

    const validateTitle = (val) => {
        if (val.trim().length < 3 || val.trim().length > 120) {
            return 'Title must be 3-120 characters';
        }
        return '';
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        if (name === 'title') setTitleError('');
    };

    const handleTitleBlur = () => {
        setTitleError(validateTitle(form.title));
    };

    const generateDescription = async () => {
        const err = validateTitle(form.title);
        if (err) { setTitleError(err); return; }
        setGenerating(true);
        try {
            const res = await api.post('/ai/generate-description', { title: form.title });
            setForm(prev => ({ ...prev, description: res.data.description || prev.description }));
        } catch (e) {
            setError(e.response?.data?.message || 'AI generation failed.');
        } finally {
            setGenerating(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const tErr = validateTitle(form.title);
        if (tErr) { setTitleError(tErr); return; }

        setSaving(true);
        setError('');
        try {
            const payload = { ...form };
            if (isEdit) {
                await api.patch(`/tasks/${id}`, payload);
            } else {
                await api.post('/tasks', payload);
            }
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to save task.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="app-layout"><div className="empty-state"><p>Loading...</p></div></div>;

    return (
        <div className="app-layout">
            <div className="page-header">
                <h2 className="page-title">{isEdit ? 'Edit Task' : 'New Task'}</h2>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="task-section">
                <form className="task-form" onSubmit={handleSubmit}>
                    <label>Task title</label>
                    <input
                        name="title"
                        value={form.title}
                        onChange={handleChange}
                        onBlur={handleTitleBlur}
                        placeholder="e.g. Build the project dashboard"
                        maxLength={120}
                    />
                    {titleError && <span className="field-error">{titleError}</span>}

                    <div className="description-heading">
                        <label>Task description</label>
                        <button type="button" className="ai-button" onClick={generateDescription} disabled={generating}>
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
                            <label>Status</label>
                            <select name="status" value={form.status} onChange={handleChange}>
                                <option>To do</option>
                                <option>Doing</option>
                                <option>Done</option>
                            </select>
                        </div>
                        <div>
                            <label>Priority</label>
                            <select name="priority" value={form.priority} onChange={handleChange}>
                                <option>Low</option>
                                <option>Medium</option>
                                <option>High</option>
                                <option>Urgent</option>
                            </select>
                        </div>
                        <div>
                            <label>Due date (dd-mm-yyyy)</label>
                            <input
                                type="date"
                                name="dueDate"
                                value={form.dueDate}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button className="primary-button task-submit" disabled={saving}>
                            {saving ? 'Saving...' : 'Save task'}
                        </button>
                        <button type="button" className="secondary-button" onClick={() => navigate('/dashboard')}>
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
