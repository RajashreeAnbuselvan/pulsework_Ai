
import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { Trash2, Edit, Sparkles, FileText, Send, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { format } from 'date-fns';

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

function formatBytes(bytes) {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function TaskDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [uploadError, setUploadError] = useState('');
    const [uploading, setUploading] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [summary, setSummary] = useState('');
    const [summarizing, setSummarizing] = useState(false);
    const [summaryError, setSummaryError] = useState('');

    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState('');
    const [sources, setSources] = useState([]);
    const [asking, setAsking] = useState(false);
    const [askError, setAskError] = useState('');

    const loadTask = async () => {
        try {
            const res = await api.get(`/tasks/${id}`);
            setTask(res.data.task || res.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load task.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadTask(); }, [id]);

    // DELETE TASK
    const handleDeleteTask = async () => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${task.title}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        setDeleting(true);
        setError('');

        try {
            await api.delete(`/tasks/${id}`);
            navigate('/dashboard', {
                replace: true,
                state: { message: 'Task deleted successfully.' }
            });
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete task.');
            setDeleting(false);
        }
    };

    const onDrop = useCallback(async (acceptedFiles, rejectedFiles) => {
        setUploadError('');

        if (rejectedFiles.length > 0) {
            const rej = rejectedFiles[0];
            if (rej.errors.some(e => e.code === 'file-too-large')) {
                setUploadError('File exceeds 5 MB limit.');
            } else {
                setUploadError('Only PNG and JPG files are allowed.');
            }
            return;
        }

        if (acceptedFiles.length === 0) return;

        const file = acceptedFiles[0];
        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        try {
            await api.post(`/tasks/${id}/attachments`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            await loadTask();
        } catch (err) {
            setUploadError(err.response?.data?.message || 'Upload failed.');
        } finally {
            setUploading(false);
        }
    }, [id]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'] },
        maxSize: 5 * 1024 * 1024,
        multiple: false
    });

    const handleDeleteAttachment = async (attachmentId) => {
        if (!window.confirm('Delete this attachment?')) return;
        try {
            await api.delete(`/tasks/${id}/attachments/${attachmentId}`);
            await loadTask();
        } catch (err) {
            setUploadError(err.response?.data?.message || 'Delete failed.');
        }
    };

    const handleSummarize = async () => {
        setSummarizing(true);
        setSummaryError('');
        setSummary('');
        try {
            const res = await api.post(`/ai/summarize-task/${id}`);
            setSummary(res.data.summary);
        } catch (err) {
            setSummaryError(err.response?.data?.message || 'Summarization failed.');
        } finally {
            setSummarizing(false);
        }
    };

    const handleAskDocuments = async (e) => {
        e.preventDefault();
        if (!question.trim()) return;
        setAsking(true);
        setAskError('');
        setAnswer('');
        setSources([]);
        try {
            const res = await api.post(`/ai/ask-documents/${id}`, { question });
            setAnswer(res.data.answer);
            setSources(res.data.sources || []);
        } catch (err) {
            setAskError(err.response?.data?.message || 'Request failed.');
        } finally {
            setAsking(false);
        }
    };

    if (loading) return <div className="app-layout"><div className="empty-state"><p>Loading task...</p></div></div>;
    if (error && !task) return <div className="app-layout"><div className="error-message">{error}</div></div>;
    if (!task) return null;

    const priorityClass = task.priority?.toLowerCase();

    return (
        <div className="app-layout">
            <div className="page-header">
                <button className="secondary-button" onClick={() => navigate('/dashboard')}>
                    <ArrowLeft size={16} /> Back
                </button>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button
                        className="secondary-button"
                        onClick={() => navigate(`/tasks/${id}/edit`)}
                    >
                        <Edit size={16} /> Edit
                    </button>

                    <button
                        type="button"
                        className="secondary-button"
                        onClick={handleDeleteTask}
                        disabled={deleting}
                        style={{
                            color: '#dc2626',
                            borderColor: '#dc2626'
                        }}
                    >
                        <Trash2 size={16} />
                        {deleting ? 'Deleting...' : 'Delete Task'}
                    </button>
                </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="task-detail-layout">
                {/* LEFT COLUMN */}
                <div className="task-detail-left">
                    <div className="task-section">
                        <div className="task-detail-header">
                            <h2 className="task-detail-title">{task.title}</h2>
                            <div className="task-detail-badges">
                                <span className={`task-status status-${task.status?.toLowerCase().replace(/\s+/g, '-')}`}>
                                    {task.status}
                                </span>
                                <span className={`priority-badge ${priorityClass}`}>{task.priority}</span>
                            </div>
                        </div>

                        {task.dueDate && (
                            <p className="task-detail-due">
                                Due {format(new Date(task.dueDate), 'dd-MMM')}
                            </p>
                        )}

                        <p className="task-detail-desc">
                            {task.description || 'No description provided.'}
                        </p>
                    </div>

                    {/* ATTACHMENTS */}
                    <div className="task-section">
                        <h3 className="section-label">Attachments</h3>

                        {task.attachments?.length > 0 && (
                            <div className="attachment-list" style={{ marginBottom: 14 }}>
                                {task.attachments.map(att => (
                                    <div className="attachment-item" key={att._id}>
                                        <a
                                            href={att.url?.startsWith('/uploads') ? `${API_BASE}${att.url}` : att.url}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            📎 {att.originalName}
                                        </a>
                                        {att.size && <span className="att-size">{formatBytes(att.size)}</span>}
                                        <button
                                            type="button"
                                            className="icon-button delete"
                                            title="Remove attachment"
                                            onClick={() => handleDeleteAttachment(att._id)}
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {uploadError && <div className="error-message" style={{ marginBottom: 10 }}>{uploadError}</div>}

                        <div
                            {...getRootProps()}
                            className={'dropzone' + (isDragActive ? ' dropzone-active' : '')}
                        >
                            <input {...getInputProps()} />
                            <FileText size={22} />
                            <p>{uploading ? 'Uploading...' : 'Drop PNG / JPG here (max 5 MB)'}</p>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN */}
                <div className="task-detail-right">
                    {/* AI SUMMARY */}
                    <div className="task-section">
                        <h3 className="section-label"><Sparkles size={15} /> AI Summary</h3>
                        <button
                            className="primary-button"
                            style={{ marginBottom: 12 }}
                            onClick={handleSummarize}
                            disabled={summarizing}
                        >
                            {summarizing ? 'Summarising...' : 'Summarise'}
                        </button>
                        {summaryError && <div className="error-message">{summaryError}</div>}
                        {summary && (
                            <div className="ai-result">
                                <p>{summary}</p>
                            </div>
                        )}
                    </div>

                    {/* ASK YOUR DOCUMENTS */}
                    <div className="task-section">
                        <h3 className="section-label"><FileText size={15} /> Ask Your Documents</h3>
                        <form onSubmit={handleAskDocuments}>
                            <input
                                className="ask-input"
                                placeholder="Ask a question about your documents..."
                                value={question}
                                onChange={e => setQuestion(e.target.value)}
                            />
                            <button
                                className="primary-button"
                                style={{ marginTop: 10 }}
                                disabled={asking || !question.trim()}
                            >
                                <Send size={15} /> {asking ? 'Asking...' : 'Ask'}
                            </button>
                        </form>
                        {askError && <div className="error-message" style={{ marginTop: 10 }}>{askError}</div>}
                        {answer && (
                            <div className="ai-result" style={{ marginTop: 12 }}>
                                <p>{answer}</p>
                                {sources.length > 0 && (
                                    <div className="ai-sources">
                                        <strong>Sources:</strong>
                                        <ul>
                                            {sources.map((s, i) => <li key={i}>{s}</li>)}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
