
const mongoose = require('mongoose');
const Task = require('../models/Task');

const isAdmin = (req) => req.user.role === 'admin';

// Safely extract owner ID from task.createdBy regardless of populate state:
// - populated:   task.createdBy = { _id: ObjectId, name, email }  => use ._id
// - unpopulated: task.createdBy = ObjectId                         => use directly
// - null:        populate() returned null (user deleted from DB)   => use task._doc.createdBy (raw stored ObjectId)
const getOwnerId = (task) => {
    const cb = task.createdBy;
    if (!cb) {
        // populate() returned null — user was deleted.
        // Fall back to the raw stored ObjectId via the Mongoose internal document.
        const raw = task.get('createdBy');
        return raw ? raw.toString() : null;
    }
    if (cb._id) return cb._id.toString();   // populated object
    return cb.toString();                    // raw ObjectId
};

const canAccessTask = (task, req) => {
    if (isAdmin(req)) return true;
    const ownerId = getOwnerId(task);
    if (!ownerId) return false;
    return ownerId === req.user.id;
};

// CREATE TASK
const createTask = async (req, res, next) => {
    try {
        const { title, description, status, priority, dueDate } = req.body;

        if (!title || title.trim().length < 3 || title.trim().length > 120) {
            return res.status(400).json({
                success: false,
                message: 'Title must contain between 3 and 120 characters.'
            });
        }

        if (status && !['To do', 'Doing', 'Done'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid task status.' });
        }

        if (priority && !['Low', 'Medium', 'High', 'Urgent'].includes(priority)) {
            return res.status(400).json({ success: false, message: 'Invalid task priority.' });
        }

        if (dueDate && Number.isNaN(Date.parse(dueDate))) {
            return res.status(400).json({ success: false, message: 'Invalid due date.' });
        }

        const task = await Task.create({
            title: title.trim(),
            description,
            status,
            priority,
            dueDate: dueDate || null,
            createdBy: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: 'Task created successfully.',
            task
        });
    } catch (error) {
        next(error);
    }
};

// GET ALL TASKS
const getAllTasks = async (req, res, next) => {
    try {
        const filter = isAdmin(req) ? {} : { createdBy: req.user.id };

        const tasks = await Task.find(filter)
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalTasks: tasks.length,
            tasks
        });
    } catch (error) {
        next(error);
    }
};

// GET SINGLE TASK
const getTaskById = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid task ID.' });
        }

        const task = await Task.findById(req.params.id)
            .populate('createdBy', 'name email');

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found.' });
        }

        const ownerId = getOwnerId(task);
        console.log(`[getTaskById] taskId=${req.params.id} ownerId=${ownerId} requesterId=${req.user.id} role=${req.user.role} match=${ownerId === req.user.id}`);

        if (!canAccessTask(task, req)) {
            return res.status(403).json({
                success: false,
                message: 'You are not allowed to access this task.'
            });
        }

        return res.status(200).json({ success: true, task });
    } catch (error) {
        next(error);
    }
};

// UPDATE TASK
const updateTask = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid task ID.' });
        }

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found.' });
        }

        if (!canAccessTask(task, req)) {
            return res.status(403).json({
                success: false,
                message: 'You are not allowed to update this task.'
            });
        }

        const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate'];
        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                task[field] = req.body[field];
            }
        }

        await task.save();

        return res.status(200).json({
            success: true,
            message: 'Task updated successfully.',
            task
        });
    } catch (error) {
        next(error);
    }
};

// DELETE TASK
const deleteTask = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid task ID.' });
        }

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found.' });
        }

        if (!canAccessTask(task, req)) {
            return res.status(403).json({
                success: false,
                message: 'You are not allowed to delete this task.'
            });
        }

        await task.deleteOne();

        return res.status(200).json({ success: true, message: 'Task deleted successfully.' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createTask,
    getAllTasks,
    getTaskById,
    updateTask,
    deleteTask
};
