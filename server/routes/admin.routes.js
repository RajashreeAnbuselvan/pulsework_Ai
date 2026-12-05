const express = require('express');
const router = express.Router();

const authMiddleware = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');
const { getAllUsers, getUserById, updateUserRole } = require('../controllers/users.controller');
const Task = require('../models/Task');

router.use(authMiddleware, roleMiddleware('admin'));

router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id/role', updateUserRole);

// Admin task stats
router.get('/stats', async (req, res) => {
    try {
        const User = require('../models/User');
        const [totalUsers, totalTasks, tasksByStatus] = await Promise.all([
            User.countDocuments(),
            Task.countDocuments(),
            Task.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } }
            ])
        ]);

        const statusMap = {};
        tasksByStatus.forEach(s => { statusMap[s._id] = s.count; });

        return res.status(200).json({
            success: true,
            stats: {
                totalUsers,
                totalTasks,
                todo: statusMap['To do'] || 0,
                doing: statusMap['Doing'] || 0,
                done: statusMap['Done'] || 0
            }
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch stats.' });
    }
});

module.exports = router;
