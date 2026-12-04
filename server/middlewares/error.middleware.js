
const errorMiddleware = (error, req, res, next) => {
    console.error('API Error:', error.message);

    if (res.headersSent) {
        return next(error);
    }

    if (error instanceof SyntaxError && error.status === 400) {
        return res.status(400).json({
            success: false,
            message: 'Invalid JSON request body.'
        });
    }

    if (error.type === 'entity.too.large') {
        return res.status(413).json({
            success: false,
            message: 'Request body is too large.'
        });
    }

    if (error.name === 'MulterError') {
        const statusCode = error.code === 'LIMIT_FILE_SIZE'
            ? 413
            : 400;

        return res.status(statusCode).json({
            success: false,
            message: error.code === 'LIMIT_FILE_SIZE'
                ? 'Image must not exceed 5 MB.'
                : error.message
        });
    }

    if (error.statusCode && error.statusCode < 500) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message
        });
    }

    if (error.code === 11000) {
        const field = Object.keys(error.keyValue || {})[0];

        return res.status(409).json({
            success: false,
            message: field
                ? `${field} already exists.`
                : 'Duplicate value already exists.'
        });
    }

    if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors).map(
            item => item.message
        );

        return res.status(400).json({
            success: false,
            message: 'Validation failed.',
            errors
        });
    }

    if (error.name === 'CastError') {
        return res.status(400).json({
            success: false,
            message: 'Invalid resource identifier.'
        });
    }

    if (
        error.name === 'JsonWebTokenError' ||
        error.name === 'TokenExpiredError'
    ) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired authentication token.'
        });
    }

    return res.status(500).json({
        success: false,
        message: 'Internal server error.'
    });
};

module.exports = errorMiddleware;
