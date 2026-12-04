
const express = require('express');

const router = express.Router();

const authMiddleware = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');

const {
    uploadProfileImage
} = require('../controllers/upload.controller');

router.post(
    '/profile-image',
    authMiddleware,
    upload.single('image'),
    uploadProfileImage
);

module.exports = router;
