
const express = require('express');
const router = express.Router();

const {
    register,
    login,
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

// ADMIN ROUTE
router.get(
    '/admin',
    authMiddleware,
    roleMiddleware('admin'),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: 'Welcome Admin! You have admin access.',
            user: req.user
        });
    }
);

// MEMBER ROUTE
router.get(
    '/member',
    authMiddleware,
    roleMiddleware('member'),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: 'Welcome Member! You have member access.',
            user: req.user
        });
    }
);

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
