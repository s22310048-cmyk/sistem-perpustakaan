const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database');
const { SECRET_KEY, verifyToken } = require('../middleware/auth');

// POST /api/auth/login
router.post('/login', (req, res) => {
    const { username, password, role } = req.body;
    
    if (!username || !password || !role) {
        return res.status(400).json({ message: 'Username, password, and role are required.' });
    }

    db.get('SELECT * FROM User WHERE username = ?', [username], (err, user) => {
        if (err) return res.status(500).json({ message: 'Database error', error: err.message });
        if (!user) return res.status(404).json({ message: 'User not found.' });

        const passwordIsValid = bcrypt.compareSync(password, user.password);
        if (!passwordIsValid) return res.status(401).json({ message: 'Invalid password.' });

        // Validate Role (admin logic assumes staff or kepala_perpus or teknisi)
        const isUserAdmin = ['staff', 'kepala_perpus', 'teknisi'].includes(user.role);
        if (role === 'admin' && !isUserAdmin) return res.status(403).json({ message: 'Bukan akun Admin/Staff.' });
        if (role === 'mahasiswa' && user.role !== 'mahasiswa') return res.status(403).json({ message: 'Bukan akun Mahasiswa.' });

        const token = jwt.sign(
            { id_user: user.id_user, username: user.username, role: user.role, status: user.status },
            SECRET_KEY,
            { expiresIn: 86400 } // 24 hours
        );

        res.status(200).json({
            message: 'Login successful',
            token: token,
            user: {
                id_user: user.id_user,
                nama: user.nama,
                username: user.username,
                role: user.role,
                status: user.status
            }
        });
    });
});

// GET /api/auth/me (Get profile)
router.get('/me', verifyToken, (req, res) => {
    const { id_user, role } = req.user;

    // Fetch extra details based on role
    if (role === 'mahasiswa') {
        db.get('SELECT m.*, u.nama as nama_user, u.username, u.status, u.created_at FROM Mahasiswa m JOIN User u ON m.id_user = u.id_user WHERE m.id_user = ?', [id_user], (err, mhs) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(mhs);
        });
    } else {
        db.get('SELECT s.*, u.nama as nama_user, u.username, u.status, u.created_at FROM Staff s JOIN User u ON s.id_user = u.id_user WHERE s.id_user = ?', [id_user], (err, staff) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(staff);
        });
    }
});

// POST /api/auth/register
router.post('/register', (req, res) => {
    require('fs').appendFileSync('requests.log', `Register attempt: ${JSON.stringify(req.body)}\n`);
    const { nama, username, password, email, nim, fakultas, prodi } = req.body;

    if (!nama || !username || !password || !nim) {
        return res.status(400).json({ message: 'Nama, username, password, and nim are required.' });
    }

    db.get('SELECT username FROM User WHERE username = ?', [username], (err, user) => {
        if (err) return res.status(500).json({ message: 'Database error', error: err.message });
        if (user) return res.status(400).json({ message: 'Username already exists.' });

        const hash = bcrypt.hashSync(password, 8);
        db.run(`INSERT INTO User (nama, username, password, role) VALUES (?, ?, ?, 'mahasiswa')`, [nama, username, hash], function(err) {
            if (err) {
                require('fs').appendFileSync('requests.log', `Error inserting User: ${err.message}\n`);
                return res.status(500).json({ message: 'Database error (User)', error: err.message });
            }
            
            const userId = this.lastID;
            require('fs').appendFileSync('requests.log', `User inserted with ID: ${userId}\n`);
            db.run(`INSERT INTO Mahasiswa (nim, nama, fakultas, prodi, email, id_user) VALUES (?, ?, ?, ?, ?, ?)`, 
                [nim, nama, fakultas || '', prodi || '', email || '', userId], function(err) {
                if (err) {
                    require('fs').appendFileSync('requests.log', `Error inserting Mahasiswa: ${err.message}\n`);
                    return res.status(500).json({ message: 'Database error (Mahasiswa)', error: err.message });
                }
                require('fs').appendFileSync('requests.log', `Mahasiswa inserted successfully!\n`);
                res.status(201).json({ message: 'User registered successfully!' });
            });
        });
    });
});

// POST /api/auth/forgot-password
router.post('/forgot-password', (req, res) => {
    const { username, newPassword } = req.body;

    if (!username || !newPassword) {
        return res.status(400).json({ message: 'Username and new password are required.' });
    }

    const hash = bcrypt.hashSync(newPassword, 8);
    db.run('UPDATE User SET password = ? WHERE username = ?', [hash, username], function(err) {
        if (err) return res.status(500).json({ message: 'Database error', error: err.message });
        if (this.changes === 0) return res.status(404).json({ message: 'User not found.' });
        
        res.status(200).json({ message: 'Password updated successfully.' });
    });
});

module.exports = router;
