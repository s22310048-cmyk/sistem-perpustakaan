const fs = require('fs');
const logError = (err) => fs.appendFileSync('error_crash.log', (err.stack || err) + '\n');

try {
    const express = require('express');
    const cors = require('cors');

    const app = express();
    const PORT = process.env.PORT || 3000;

    // Middleware
    app.use(cors());
    app.use(express.json());

    // Routes
    const authRoutes = require('./routes/auth');
    const booksRoutes = require('./routes/books');
    const transactionsRoutes = require('./routes/transactions');
    const adminRoutes = require('./routes/admin');

    app.use('/api/auth', authRoutes);
    app.use('/api/books', booksRoutes);
    app.use('/api/transactions', transactionsRoutes);
    app.use('/api/admin', adminRoutes);

    // Database initialization logs happen inside database.js
    require('./database');

    app.get('/', (req, res) => {
        res.json({ message: 'Welcome to Mobile Library Management API' });
    });

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}.`);
    });
} catch (e) {
    logError(e);
    process.exit(1);
}
