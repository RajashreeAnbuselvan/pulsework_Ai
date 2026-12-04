
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 50
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 254
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        role: {
            type: String,
            enum: ['admin', 'member'],
            default: 'member'
        },

        profileImage: {
            url: {
                type: String,
                default: ''
            },
            public_id: {
                type: String,
                default: ''
            }
        },

        tokenVersion: {
            type: Number,
            default: 0
        },

        resetPasswordToken: {
            type: String,
            default: undefined,
            select: false
        },

        resetPasswordExpires: {
            type: Date,
            default: undefined,
            select: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('User', userSchema);
