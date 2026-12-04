const express = require('express');
const router = express.Router();

const authMiddleware = require('../middlewares/auth.middleware');
const upload = require('../middlewares/taskAttachment.middleware');

const {
    addTaskAttachment,
    deleteTaskAttachment
} = require('../controllers/taskAttachment.controller');

router.use(authMiddleware);

router.post('/:id/attachments', upload.single('file'), addTaskAttachment);

router.delete(
    '/:id/attachments/:attachmentId',
    deleteTaskAttachment
);

module.exports = router;