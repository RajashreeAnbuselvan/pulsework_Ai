const mongoose = require('mongoose');
const Task = require('../models/Task');
const cloudinary = require('../config/cloudinary');

const isAdmin = (req) => req.user.role === 'admin';

const canAccessTask = (task, req) => {
    return (
        isAdmin(req) ||
        task.createdBy.toString() === req.user.id
    );
};

// Upload file to Cloudinary
const uploadToCloudinary = (file, resourceType) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: 'pulseworks/task-attachments',
                resource_type: resourceType
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        stream.end(file.buffer);
    });
};

// ADD TASK ATTACHMENT
const addTaskAttachment = async (req, res, next) => {
    let uploadedFile = null;
    let resourceType = null;

    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task ID.'
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please select a file to upload.'
            });
        }

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found.'
            });
        }

        if (!canAccessTask(task, req)) {
            return res.status(403).json({
                success: false,
                message: 'You are not allowed to modify this task.'
            });
        }

        resourceType = req.file.mimetype.startsWith('image/')
            ? 'image'
            : 'raw';

        uploadedFile = await uploadToCloudinary(
            req.file,
            resourceType
        );

        const attachment = {
            originalName: req.file.originalname,
            url: uploadedFile.secure_url,
            public_id: uploadedFile.public_id,
            resourceType,
            format: uploadedFile.format,
            size: req.file.size
        };

        task.attachments.push(attachment);
        await task.save();

        return res.status(201).json({
            success: true,
            message: 'Task attachment uploaded successfully.',
            attachment: task.attachments[
                task.attachments.length - 1
            ]
        });
    } catch (error) {
        // Remove uploaded Cloudinary file if database saving fails
        if (uploadedFile) {
            try {
                await cloudinary.uploader.destroy(
                    uploadedFile.public_id,
                    { resource_type: resourceType }
                );
            } catch (cleanupError) {
                console.error(
                    'Cloudinary cleanup failed:',
                    cleanupError.message
                );
            }
        }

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
            return res.status(400).json({
                success: false,
                message: 'Invalid task or attachment ID.'
            });
        }

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found.'
            });
        }

        if (!canAccessTask(task, req)) {
            return res.status(403).json({
                success: false,
                message: 'You are not allowed to modify this task.'
            });
        }

        const attachment = task.attachments.id(
            req.params.attachmentId
        );

        if (!attachment) {
            return res.status(404).json({
                success: false,
                message: 'Attachment not found.'
            });
        }

        await cloudinary.uploader.destroy(
            attachment.public_id,
            { resource_type: attachment.resourceType }
        );

        attachment.deleteOne();
        await task.save();

        return res.status(200).json({
            success: true,
            message: 'Task attachment deleted successfully.'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    addTaskAttachment,
    deleteTaskAttachment
};