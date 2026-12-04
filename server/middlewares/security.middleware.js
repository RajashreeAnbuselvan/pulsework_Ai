
const containsUnsafeKeys = (value) => {
    if (Array.isArray(value)) {
        return value.some(containsUnsafeKeys);
    }

    if (value !== null && typeof value === 'object') {
        for (const key of Object.keys(value)) {
            if (key.startsWith('$') || key.includes('.')) {
                return true;
            }

            if (containsUnsafeKeys(value[key])) {
                return true;
            }
        }
    }

    return false;
};

const securityMiddleware = (req, res, next) => {
    if (
        req.body &&
        (
            typeof req.body !== 'object' ||
            Array.isArray(req.body)
        )
    ) {
        return res.status(400).json({
            success: false,
            message: 'Request body must be a JSON object.'
        });
    }

    if (containsUnsafeKeys(req.body)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid request data.'
        });
    }

    next();
};

module.exports = securityMiddleware;
