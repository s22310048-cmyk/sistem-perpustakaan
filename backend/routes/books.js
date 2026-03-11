const express = require('express');
const router = express.Router();
const db = require('../database');
const { verifyToken, hasRole } = require('../middleware/auth');

// GET /api/books (with optional ?q=search_term, ?kategori=id)
router.get('/', (req, res) => {
    let query = 'SELECT b.*, k.nama_kategori FROM Buku b LEFT JOIN Kategori_Buku k ON b.id_kategori = k.id_kategori WHERE 1=1';
    const params = [];

    if (req.query.q) {
        query += ' AND (b.judul LIKE ? OR b.penulis LIKE ?)';
        params.push(`%${req.query.q}%`, `%${req.query.q}%`);
    }

    if (req.query.kategori) {
        query += ' AND b.id_kategori = ?';
        params.push(req.query.kategori);
    }

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// GET /api/books/:id
router.get('/:id', (req, res) => {
    db.get('SELECT b.*, k.nama_kategori FROM Buku b LEFT JOIN Kategori_Buku k ON b.id_kategori = k.id_kategori WHERE b.id_buku = ?', [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ message: 'Book not found' });
        
        // Fetch ratings as well
        db.all('SELECT r.*, m.nama as nama_mahasiswa FROM Rating_Buku r JOIN Mahasiswa m ON r.id_mahasiswa = m.id_mahasiswa WHERE r.id_buku = ?', [req.params.id], (err, ratings) => {
            row.reviews = ratings || [];
            res.json({ data: row });
        });
    });
});

// POST /api/books (Staff/Kepala)
router.post('/', verifyToken, hasRole(['staff', 'kepala_perpus']), (req, res) => {
    const { judul, penulis, penerbit, tahun_terbit, isbn, id_kategori, jumlah_total, lokasi_rak } = req.body;
    
    db.run(
        'INSERT INTO Buku (judul, penulis, penerbit, tahun_terbit, isbn, id_kategori, jumlah_total, jumlah_tersedia, lokasi_rak) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [judul, penulis, penerbit, tahun_terbit, isbn, id_kategori, jumlah_total, jumlah_total, lokasi_rak],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ message: 'Book added', id_buku: this.lastID });
        }
    );
});

// PUT /api/books/:id (Staff/Kepala)
router.put('/:id', verifyToken, hasRole(['staff', 'kepala_perpus']), (req, res) => {
    const { judul, penulis, penerbit, tahun_terbit, isbn, id_kategori, jumlah_total, jumlah_tersedia, lokasi_rak, status_buku } = req.body;
    
    db.run(
        'UPDATE Buku SET judul=?, penulis=?, penerbit=?, tahun_terbit=?, isbn=?, id_kategori=?, jumlah_total=?, jumlah_tersedia=?, lokasi_rak=?, status_buku=? WHERE id_buku=?',
        [judul, penulis, penerbit, tahun_terbit, isbn, id_kategori, jumlah_total, jumlah_tersedia, lokasi_rak, status_buku, req.params.id],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(404).json({ message: 'Book not found' });
            res.json({ message: 'Book updated' });
        }
    );
});

// DELETE /api/books/:id (Staff/Kepala)
router.delete('/:id', verifyToken, hasRole(['staff', 'kepala_perpus']), (req, res) => {
    db.run('DELETE FROM Buku WHERE id_buku = ?', [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ message: 'Book not found' });
        res.json({ message: 'Book deleted' });
    });
});

module.exports = router;
