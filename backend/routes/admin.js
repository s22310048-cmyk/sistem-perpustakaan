const express = require('express');
const router = express.Router();
const db = require('../database');
const { verifyToken, hasRole } = require('../middleware/auth');

// GET /api/admin/dashboard
// Menampilkan statistik: jumlah peminjaman (aktif), buku paling sering dipinjam, tren kunjungan, aktivitas pengguna
router.get('/dashboard', verifyToken, hasRole(['staff', 'kepala_perpus', 'teknisi']), (req, res) => {
    const report = {};

    db.serialize(() => {
        // Jumlah peminjaman aktif
        db.get('SELECT COUNT(*) as aktif FROM Peminjaman WHERE status = "dipinjam"', (err, row) => {
            report.peminjaman_aktif = row.aktif;
        });

        // Buku paling populer
        db.all('SELECT b.judul, COUNT(dp.id_detail) as total_pinjam FROM Detail_Peminjaman dp JOIN Buku b ON dp.id_buku = b.id_buku GROUP BY dp.id_buku ORDER BY total_pinjam DESC LIMIT 5', (err, rows) => {
            report.buku_terpopuler = rows || [];
        });

        // Tren kunjungan (top 5 by purpose)
        db.all('SELECT tujuan_kunjungan, COUNT(*) as jumlah FROM Riwayat_Kunjungan GROUP BY tujuan_kunjungan ORDER BY jumlah DESC', (err, rows) => {
            report.tren_kunjungan = rows || [];
        });

        // Total pengguna (mahasiswa vs staff)
        db.all('SELECT role, COUNT(*) as jumlah FROM User GROUP BY role', (err, rows) => {
            report.aktivitas_pengguna = rows || [];
            res.json({ data: report });
        });
    });
});

// POST /api/admin/reviews (For mahasiswa to add review)
router.post('/reviews', verifyToken, (req, res) => {
    const { id_buku, rating, komentar } = req.body;
    
    // Only mahasiswa can review
    if (req.user.role !== 'mahasiswa') return res.status(403).json({ message: 'Only mahasiswa can review books.' });

    db.get('SELECT id_mahasiswa FROM Mahasiswa WHERE id_user = ?', [req.user.id_user], (err, mhs) => {
        if (err || !mhs) return res.status(500).json({ error: 'Mahasiswa record not found' });

        db.run('INSERT INTO Rating_Buku (id_buku, id_mahasiswa, rating, komentar) VALUES (?, ?, ?, ?)', [id_buku, mhs.id_mahasiswa, rating, komentar], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            
            // Add point for reviewing
            db.run('INSERT INTO Poin_Membaca (id_mahasiswa, id_buku, poin, konten_review) VALUES (?, ?, 10, ?)', [mhs.id_mahasiswa, id_buku, 'Review book bonus']);
            
            res.status(201).json({ message: 'Review added successfully and 10 points awarded.', id_rating: this.lastID });
        });
    });
});

// GET /api/admin/points (For mahasiswa to check points)
router.get('/points', verifyToken, (req, res) => {
    if (req.user.role !== 'mahasiswa') return res.status(403).json({ message: 'Only mahasiswa can view points.' });

    db.get('SELECT id_mahasiswa FROM Mahasiswa WHERE id_user = ?', [req.user.id_user], (err, mhs) => {
        if (err || !mhs) return res.status(500).json({ error: 'Mahasiswa record not found' });

        db.get('SELECT SUM(poin) as total_poin FROM Poin_Membaca WHERE id_mahasiswa = ?', [mhs.id_mahasiswa], (err, row) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ total_poin: row.total_poin || 0 });
        });
    });
});

module.exports = router;
