const express = require('express');
const router = express.Router();

const authMiddleware = require('../middlewares/auth.middleware');

const {
    chatWithAI,
    generateTaskDescription,
    summarizeTask,
    askDocuments
} = require('../controllers/ai.controller');

router.use(authMiddleware);

router.post('/chat', chatWithAI);
router.post('/generate-description', generateTaskDescription);
router.post('/summarize-task/:taskId', summarizeTask);
router.post('/ask-documents/:taskId', askDocuments);

module.exports = router;
