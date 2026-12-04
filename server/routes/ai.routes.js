const express = require('express');
const router = express.Router();

const authMiddleware = require('../middlewares/auth.middleware');

const {
    chatWithAI,
    generateTaskDescription,
    summarizeTask
} = require('../controllers/ai.controller');

router.use(authMiddleware);

router.post('/chat', chatWithAI);

router.post('/generate-description', generateTaskDescription);

router.post('/summarize-task/:taskId', summarizeTask);

module.exports = router;