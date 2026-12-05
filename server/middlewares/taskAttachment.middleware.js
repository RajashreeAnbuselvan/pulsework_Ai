const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

const allowedMimes = ['image/jpeg', 'image/png'];

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../uploads'));
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const unique = crypto.randomBytes(16).toString('hex');
        cb(null, `${unique}${ext}`);
    }
});

const fileFilter = (req, file, cb) => {
    if (!allowedMimes.includes(file.mimetype)) {
        const error = new Error('Only JPG and PNG files are allowed.');
        error.statusCode = 400;
        return cb(error);
    }
    cb(null, true);
};

const taskAttachmentUpload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    }
});

module.exports = taskAttachmentUpload;
