const jwt = require('jsonwebtoken');
const db = require('../database');

const SECRET_KEY = 'library_secret_key_123'; // In production, use environment variables

const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.status(403).json({ message: 'No token provided.' });

    const token = authHeader.split(' ')[1]; // Bearer <token>
    if (!token) return res.status(403).json({ message: 'No token provided.' });

    jwt.verify(token, SECRET_KEY, (err, decoded) => {
        if (err) return res.status(401).json({ message: 'Unauthorized! Token is invalid.' });
        req.user = decoded;
        next();
    });
};

const hasRole = (roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Require authorized role.' });
        }
        next();
    };
};

module.exports = {
    verifyToken,
    hasRole,
    SECRET_KEY
};
