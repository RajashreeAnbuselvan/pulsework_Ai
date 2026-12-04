const multer = require('multer');

const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf'
];

const storage = multer.memoryStorage();

const fileFilter = (req, file, callback) => {
    if (!allowedTypes.includes(file.mimetype)) {
        const error = new Error(
            'Only JPG, PNG, WEBP and PDF files are allowed.'
        );

        error.statusCode = 400;
        return callback(error);
    }

    callback(null, true);
};

const taskAttachmentUpload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1
    }
});

module.exports = taskAttachmentUpload;