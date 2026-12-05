
const express = require('express');
const router = express.Router();

const {
    register,
    login,
    logout,
    getMe,
    changePassword,
    forgotPassword,
    resetPassword
} = require('../controllers/auth.controller');

const authMiddleware = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');

const {
    getMyProfile,
    updateMyProfile,
    deleteMyAccount,
    getAllUsers,
    getUserById,
    updateUserRole
} = require('../controllers/users.controller');

const {
    authLimiter,
    passwordResetLimiter
} = require('../middlewares/rateLimit.middleware');

// REGISTER & LOGIN
router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/logout', authMiddleware, logout);
router.get('/me', authMiddleware, getMe);

// FORGOT & RESET PASSWORD
router.post('/forgot-password', passwordResetLimiter, forgotPassword);
router.post('/reset-password/:token', passwordResetLimiter, resetPassword);

// CHANGE PASSWORD
router.put('/change-password', authMiddleware, changePassword);

// MY PROFILE
router.get('/my-profile', authMiddleware, getMyProfile);
router.put('/my-profile', authMiddleware, updateMyProfile);

// DELETE MY ACCOUNT
router.delete('/my-account', authMiddleware, deleteMyAccount);

// ADMIN USER MANAGEMENT
router.get(
    '/users',
    authMiddleware,
    roleMiddleware('admin'),
    getAllUsers
);

router.get(
    '/users/:id',
    authMiddleware,
    roleMiddleware('admin'),
    getUserById
);

router.put(
    '/users/:id/role',
    authMiddleware,
    roleMiddleware('admin'),
    updateUserRole
);

module.exports = router;
