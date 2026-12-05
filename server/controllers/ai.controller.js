const mongoose = require('mongoose');
const Task = require('../models/Task');
const getGeminiClient = require('../config/gemini');

const MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';

const generateAIResponse = async (prompt) => {
    const ai = await getGeminiClient();

    const response = await ai.models.generateContent({
        model: MODEL,
        contents: prompt,
        config: { temperature: 0.7, maxOutputTokens: 800 }
    });

    const result = response.text;
    if (!result) throw new Error('Gemini returned an empty response.');
    return result.trim();
};

const handleAIError = (res, error) => {
    console.error('Gemini API error:', error.message);
    if (error.statusCode === 503) {
        return res.status(503).json({ success: false, message: error.message });
    }
    return res.status(502).json({ success: false, message: 'AI service is temporarily unavailable. Please try again.' });
};

// 1. AI TASK ASSISTANT (chat)
const chatWithAI = async (req, res) => {
    try {
        const { message } = req.body;

        if (typeof message !== 'string' || !message.trim() || message.length > 2000) {
            return res.status(400).json({ success: false, message: 'Please provide a message between 1 and 2000 characters.' });
        }

        const filter = req.user.role === 'admin' ? {} : { createdBy: req.user.id };
        const tasks = await Task.find(filter)
            .select('title description status priority dueDate')
            .sort({ createdAt: -1 })
            .limit(15)
            .lean();

        const taskContext = tasks.map(t => ({
            title: t.title,
            description: t.description,
            status: t.status,
            priority: t.priority,
            dueDate: t.dueDate
        }));

        const prompt = `You are PulseWorks AI, an intelligent task management assistant.

Help the user with productivity, task planning and task management.

Here is the user's available task information:
${JSON.stringify(taskContext, null, 2)}

User's question:
${message.trim()}

Instructions:
- Give clear and useful answers.
- Use the supplied task information when relevant.
- Do not invent task records or claim to modify tasks.
- If information is missing, say so.`;

        const answer = await generateAIResponse(prompt);

        return res.status(200).json({ success: true, message: 'AI response generated successfully.', answer });
    } catch (error) {
        return handleAIError(res, error);
    }
};

// 2. GENERATE TASK DESCRIPTION
const generateTaskDescription = async (req, res) => {
    try {
        const { title } = req.body;

        if (typeof title !== 'string' || title.trim().length < 3 || title.trim().length > 120) {
            return res.status(400).json({ success: false, message: 'Task title must contain between 3 and 120 characters.' });
        }

        const prompt = `Generate a professional task description for a project management application.

Task title: ${title.trim()}

Requirements:
- Explain the task clearly.
- Include the main objective.
- Mention useful action items.
- Keep the description concise.
- Return only the description, without introductory text.`;

        const description = await generateAIResponse(prompt);

        return res.status(200).json({ success: true, message: 'Task description generated successfully.', title: title.trim(), description });
    } catch (error) {
        return handleAIError(res, error);
    }
};

// 3. SUMMARIZE TASK
const summarizeTask = async (req, res) => {
    try {
        const { taskId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({ success: false, message: 'Invalid task ID.' });
        }

        const task = await Task.findById(taskId);
        if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

        const isAdmin = req.user.role === 'admin';
        const isOwner = task.createdBy.toString() === req.user.id;
        if (!isAdmin && !isOwner) {
            return res.status(403).json({ success: false, message: 'You are not allowed to access this task.' });
        }

        const prompt = `You are PulseWorks AI.

Summarize the following project task.

Title: ${task.title}
Description: ${task.description}
Status: ${task.status}
Priority: ${task.priority}
Due date: ${task.dueDate || 'Not specified'}

Provide:
1. A short task summary.
2. Current progress based on its status.
3. Important next steps.

Do not invent completed work or missing information.`;

        const summary = await generateAIResponse(prompt);

        return res.status(200).json({ success: true, message: 'Task summarized successfully.', taskId: task._id, summary });
    } catch (error) {
        return handleAIError(res, error);
    }
};

// 4. ASK YOUR DOCUMENTS
const askDocuments = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { question } = req.body;

        if (!mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({ success: false, message: 'Invalid task ID.' });
        }

        if (typeof question !== 'string' || !question.trim() || question.length > 2000) {
            return res.status(400).json({ success: false, message: 'Please provide a question.' });
        }

        const task = await Task.findById(taskId);
        if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

        const isAdmin = req.user.role === 'admin';
        const isOwner = task.createdBy.toString() === req.user.id;
        if (!isAdmin && !isOwner) {
            return res.status(403).json({ success: false, message: 'You are not allowed to access this task.' });
        }

        const attachmentNames = task.attachments.map(a => a.originalName);

        if (attachmentNames.length === 0) {
            return res.status(200).json({
                success: true,
                answer: 'No documents are attached to this task. Please upload PNG or JPG files first.',
                sources: []
            });
        }

        const prompt = `You are PulseWorks AI, a document assistant.

The user has uploaded the following documents to a task:
${attachmentNames.map((n, i) => `${i + 1}. ${n}`).join('\n')}

Task context:
Title: ${task.title}
Description: ${task.description}

User question: ${question.trim()}

Instructions:
- Answer based on the task context and document names provided.
- Reference specific document names when relevant.
- Be honest if you cannot determine the answer from the available information.
- Do not fabricate document contents.`;

        const answer = await generateAIResponse(prompt);

        return res.status(200).json({
            success: true,
            answer,
            sources: attachmentNames
        });
    } catch (error) {
        return handleAIError(res, error);
    }
};

module.exports = {
    chatWithAI,
    generateTaskDescription,
    summarizeTask,
    askDocuments
};
