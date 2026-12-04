
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const safeUserFields =
    '-password -resetPasswordToken -resetPasswordExpires -tokenVersion';

// ==========================================
// 1. GET MY PROFILE
// ==========================================

const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select(safeUserFields);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Profile fetched successfully.',
            user
        });

    } catch (error) {
        console.error('Get profile error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch profile.'
        });
    }
};

// ==========================================
// 2. UPDATE MY PROFILE
// ==========================================

const updateMyProfile = async (req, res) => {
    try {
        const { name, email } = req.body;

        if (name === undefined && email === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name or email to update.'
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        if (name !== undefined) {
            if (
                typeof name !== 'string' ||
                name.trim().length < 2 ||
                name.trim().length > 50
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Name must contain 2 to 50 characters.'
                });
            }

            user.name = name.trim();
        }

        if (email !== undefined) {
            if (
                typeof email !== 'string' ||
                email.trim().length > 254 ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide a valid email address.'
                });
            }

            const normalizedEmail = email.trim().toLowerCase();

            const existingUser = await User.findOne({
                email: normalizedEmail,
                _id: { $ne: user._id }
            });

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: 'Email is already registered.'
                });
            }

            user.email = normalizedEmail;
        }

        await user.save();

        const updatedUser = await User.findById(user._id)
            .select(safeUserFields);

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully.',
            user: updatedUser
        });

    } catch (error) {
        console.error('Update profile error:', error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered.'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to update profile.'
        });
    }
};

// ==========================================
// 3. DELETE MY ACCOUNT
// ==========================================

const deleteMyAccount = async (req, res) => {
    try {
        const { password } = req.body;

        if (typeof password !== 'string' || !password) {
            return res.status(400).json({
                success: false,
                message: 'Current password is required.'
            });
        }

        const user = await User.findById(req.user.id)
            .select('+password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Incorrect password.'
            });
        }

        await User.findByIdAndDelete(user._id);

        return res.status(200).json({
            success: true,
            message: 'Your account has been permanently deleted.'
        });

    } catch (error) {
        console.error('Delete account error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to delete your account.'
        });
    }
};

// ==========================================
// 4. GET ALL USERS (ADMIN)
// ==========================================

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select(safeUserFields)
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalUsers: users.length,
            users
        });

    } catch (error) {
        console.error('Get all users error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch users.'
        });
    }
};

// ==========================================
// 5. GET USER BY ID (ADMIN)
// ==========================================

const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user ID.'
            });
        }

        const user = await User.findById(id)
            .select(safeUserFields);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        console.error('Get user error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch user.'
        });
    }
};

// ==========================================
// 6. UPDATE USER ROLE (ADMIN)
// ==========================================

const updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user ID.'
            });
        }

        if (!['admin', 'member'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Role must be either admin or member.'
            });
        }

        const user = await User.findByIdAndUpdate(
            id,
            { role },
            {
                new: true,
                runValidators: true
            }
        ).select(safeUserFields);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'User role updated successfully.',
            user
        });

    } catch (error) {
        console.error('Update role error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to update user role.'
        });
    }
};

module.exports = {
    getMyProfile,
    updateMyProfile,
    deleteMyAccount,
    getAllUsers,
    getUserById,
    updateUserRole
};
