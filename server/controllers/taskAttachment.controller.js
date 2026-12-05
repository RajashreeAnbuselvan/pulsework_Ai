const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const Task = require('../models/Task');

const isAdmin = (req) => req.user.role === 'admin';

const canAccessTask = (task, req) =>
    isAdmin(req) || task.createdBy.toString() === req.user.id;

// ADD TASK ATTACHMENT (local disk)
const addTaskAttachment = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid task ID.' });
        }

        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Please select a file to upload.' });
        }

        const task = await Task.findById(req.params.id);

        if (!task) {
            fs.unlink(req.file.path, () => {});
            return res.status(404).json({ success: false, message: 'Task not found.' });
        }

        if (!canAccessTask(task, req)) {
            fs.unlink(req.file.path, () => {});
            return res.status(403).json({ success: false, message: 'You are not allowed to modify this task.' });
        }

        const attachment = {
            originalName: req.file.originalname,
            filename: req.file.filename,
            url: `/uploads/${req.file.filename}`,
            public_id: '',
            resourceType: 'image',
            format: path.extname(req.file.originalname).replace('.', ''),
            size: req.file.size
        };

        task.attachments.push(attachment);
        await task.save();

        return res.status(201).json({
            success: true,
            message: 'Attachment uploaded successfully.',
            attachment: task.attachments[task.attachments.length - 1]
        });
    } catch (error) {
        if (req.file) fs.unlink(req.file.path, () => {});
        next(error);
    }
};

// DELETE TASK ATTACHMENT
const deleteTaskAttachment = async (req, res, next) => {
    try {
        if (
            !mongoose.Types.ObjectId.isValid(req.params.id) ||
            !mongoose.Types.ObjectId.isValid(req.params.attachmentId)
        ) {
            return res.status(400).json({ success: false, message: 'Invalid task or attachment ID.' });
        }

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found.' });
        }

        if (!canAccessTask(task, req)) {
            return res.status(403).json({ success: false, message: 'You are not allowed to modify this task.' });
        }

        const attachment = task.attachments.id(req.params.attachmentId);

        if (!attachment) {
            return res.status(404).json({ success: false, message: 'Attachment not found.' });
        }

        // Delete from local disk if it's a local file
        if (attachment.filename) {
            const filePath = path.join(__dirname, '../uploads', attachment.filename);
            fs.unlink(filePath, (err) => {
                if (err && err.code !== 'ENOENT') {
                    console.error('File deletion error:', err.message);
                }
            });
        }

        attachment.deleteOne();
        await task.save();

        return res.status(200).json({ success: true, message: 'Attachment deleted successfully.' });
    } catch (error) {
        next(error);
    }
};

module.exports = { addTaskAttachment, deleteTaskAttachment };
