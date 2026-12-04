
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// ==========================================
// PASSWORD VALIDATION
// ==========================================

const validatePassword = (password) => {
    if (typeof password !== 'string') {
        return 'Password must be a string.';
    }

    if (password.length < 8) {
        return 'Password must contain at least 8 characters.';
    }

    if (Buffer.byteLength(password, 'utf8') > 72) {
        return 'Password cannot exceed 72 bytes.';
    }

    if (!/[A-Z]/.test(password)) {
        return 'Password must contain an uppercase letter.';
    }

    if (!/[a-z]/.test(password)) {
        return 'Password must contain a lowercase letter.';
    }

    if (!/[0-9]/.test(password)) {
        return 'Password must contain a number.';
    }

    if (!/[^A-Za-z0-9]/.test(password)) {
        return 'Password must contain a special character.';
    }

    return null;
};

// ==========================================
// EMAIL VALIDATION
// ==========================================

const validateEmail = (email) => {
    return (
        typeof email === 'string' &&
        email.length <= 254 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    );
};

// ==========================================
// CREATE JWT
// ==========================================

const createToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured.');
    }

    return jwt.sign(
        {
            id: user._id.toString(),
            tokenVersion: user.tokenVersion || 0
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '1d',
            algorithm: 'HS256'
        }
    );
};

// ==========================================
// 1. REGISTER
// ==========================================

const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (
            typeof name !== 'string' ||
            !name.trim() ||
            !email ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Name, email and password are required.'
            });
        }

        const normalizedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (normalizedName.length < 2 || normalizedName.length > 50) {
            return res.status(400).json({
                success: false,
                message: 'Name must contain 2 to 50 characters.'
            });
        }

        if (!validateEmail(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address.'
            });
        }

        const passwordError = validatePassword(password);

        if (passwordError) {
            return res.status(400).json({
                success: false,
                message: passwordError
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = await User.create({
            name: normalizedName,
            email: normalizedEmail,
            password: hashedPassword,
            role: 'member'
        });

        const token = createToken(newUser);

        return res.status(201).json({
            success: true,
            message: 'Registration successful.',
            token,
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        console.error('Registration error:', error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered.'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Registration failed.'
        });
    }
};

// ==========================================
// 2. LOGIN
// ==========================================

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        }).select('+password');

        // Use a generic error to avoid revealing registered emails
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        const token = createToken(user);

        return res.status(200).json({
            success: true,
            message: 'Login successful.',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Login failed.'
        });
    }
};

// ==========================================
// 3. CHANGE PASSWORD
// ==========================================

const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (
            typeof currentPassword !== 'string' ||
            typeof newPassword !== 'string' ||
            !currentPassword ||
            !newPassword
        ) {
            return res.status(400).json({
                success: false,
                message: 'Current and new passwords are required.'
            });
        }

        const passwordError = validatePassword(newPassword);

        if (passwordError) {
            return res.status(400).json({
                success: false,
                message: passwordError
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

        const isCurrentPasswordValid = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isCurrentPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect.'
            });
        }

        const isSamePassword = await bcrypt.compare(
            newPassword,
            user.password
        );

        if (isSamePassword) {
            return res.status(400).json({
                success: false,
                message: 'New password must be different.'
            });
        }

        user.password = await bcrypt.hash(newPassword, 12);

        // Invalidate previously issued JWTs
        user.tokenVersion = (user.tokenVersion || 0) + 1;

        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        return res.status(200).json({
            success: true,
            message: 'Password changed successfully. Please log in again.'
        });

    } catch (error) {
        console.error('Change password error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to change password.'
        });
    }
};

// ==========================================
// 4. FORGOT PASSWORD
// ==========================================

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!validateEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address.'
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        const response = {
            success: true,
            message: 'If an account exists with this email, reset instructions will be provided.'
        };

        if (!user) {
            return res.status(200).json(response);
        }

        const resetToken = crypto.randomBytes(32).toString('hex');

        const hashedToken = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');

        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

        await user.save();

        // Development testing only. Production requires an email service.
        if (process.env.NODE_ENV !== 'production') {
            response.resetToken = resetToken;
        }

        return res.status(200).json(response);

    } catch (error) {
        console.error('Forgot password error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to process password reset.'
        });
    }
};

// ==========================================
// 5. RESET PASSWORD
// ==========================================

const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { newPassword } = req.body;

        if (
            typeof token !== 'string' ||
            !/^[a-f0-9]{64}$/i.test(token)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset token.'
            });
        }

        const passwordError = validatePassword(newPassword);

        if (passwordError) {
            return res.status(400).json({
                success: false,
                message: passwordError
            });
        }

        const hashedToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() }
        }).select('+password +resetPasswordToken +resetPasswordExpires');

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset token.'
            });
        }

        const isSamePassword = await bcrypt.compare(
            newPassword,
            user.password
        );

        if (isSamePassword) {
            return res.status(400).json({
                success: false,
                message: 'New password must be different.'
            });
        }

        user.password = await bcrypt.hash(newPassword, 12);

        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        // Revoke all previously issued JWTs
        user.tokenVersion = (user.tokenVersion || 0) + 1;

        await user.save();

        return res.status(200).json({
            success: true,
            message: 'Password reset successfully. Please log in again.'
        });

    } catch (error) {
        console.error('Reset password error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Password reset failed.'
        });
    }
};

module.exports = {
    register,
    login,
    changePassword,
    forgotPassword,
    resetPassword
};
