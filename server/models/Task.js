const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Task title is required'],
            minlength: 3,
            maxlength: 120,
            trim: true
        },

        description: {
            type: String,
            trim: true,
            default: ''
        },

        status: {
            type: String,
            enum: ['To do', 'Doing', 'Done'],
            default: 'To do'
        },

        priority: {
            type: String,
            enum: ['Low', 'Medium', 'High', 'Urgent'],
            default: 'Medium'
        },

        dueDate: {
            type: Date,
            default: null
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        attachments: [
            {
                originalName: {
                    type: String,
                    required: true
                },
                url: {
                    type: String,
                    required: true
                },
                public_id: {
                    type: String,
                    required: true
                },
                resourceType: {
                    type: String,
                    enum: ['image', 'raw'],
                    required: true
                },
                format: String,
                size: Number,
                uploadedAt: {
                    type: Date,
                    default: Date.now
                }
            }
        ]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Task', taskSchema);