const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// Safely retrieve JWT secret or fail cleanly in production
const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        if (process.env.NODE_ENV === 'production') {
            throw new Error('FATAL: JWT_SECRET environment variable is missing.');
        }
        if (!global._devJwtSecret) {
            global._devJwtSecret = crypto.randomBytes(32).toString('hex');
            console.warn('WARNING: JWT_SECRET is not set in .env. Using ephemeral in-memory secret for development.');
        }
        return global._devJwtSecret;
    }
    return secret;
};

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Authentication token required' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
        return res.status(401).json({ error: 'Authentication token required' });
    }

    try {
        const secret = getJwtSecret();
        const decoded = jwt.verify(token, secret);
        req.user = decoded;
        req.userId = decoded.userId;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid or expired token' });
    }
};

authMiddleware.getJwtSecret = getJwtSecret;

module.exports = authMiddleware;
