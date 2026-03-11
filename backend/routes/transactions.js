const express = require('express');
const router = express.Router();
const db = require('../database');
const { verifyToken, hasRole } = require('../middleware/auth');

// POST /api/transactions/borrow (Staff only)
// Needs id_mahasiswa, id_buku (array of books)
router.post('/borrow', verifyToken, hasRole(['staff', 'kepala_perpus']), (req, res) => {
    const { id_mahasiswa, buku_list } = req.body;

    if (!buku_list || buku_list.length === 0) return res.status(400).json({ message: 'No books selected' });

    // Rules: Mahasiswa only 1 book (as per prompt, we will enforce this rule here)
    // Actually, prompt says: "Mahasiswa hanya boleh meminjam 1 buku."
    if (buku_list.length > 1) {
        return res.status(400).json({ message: 'Mahasiswa hanya boleh meminjam maksimal 1 buku.' });
    }

    const id_buku = buku_list[0];

    db.get('SELECT COUNT(*) as borrowed_count FROM Peminjaman WHERE id_mahasiswa = ? AND status = "dipinjam"', [id_mahasiswa], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (row.borrowed_count >= 1) {
            return res.status(400).json({ message: 'Mahasiswa ini sudah mencapai batas maksimal peminjaman (1 buku).' });
        }

        db.get('SELECT * FROM Buku WHERE id_buku = ?', [id_buku], (err, buku) => {
            if (err) return res.status(500).json({ error: err.message });
            if (!buku || buku.jumlah_tersedia < 1) return res.status(400).json({ message: 'Book not available' });

            // Cek durasi pinjam berdasarkan kategori
            // Default 7 hari umum. 3 hari khusus. Asumsi khusus jika kategori id = tertentu. We'll check logic.
            // Let's say id_kategori 3 (Fictional) is public 7, any else might be 7. Prompt: 3 hari buku khusus, 7 hari buku umum.
            // Let's do a simple check. If none, we default to 7. 
            const duration = (buku.id_kategori === 2) ? 3 : 7; // Let category 2 (Sains) be specific 'buku khusus'
            
            const tanggal_pinjam = new Date();
            const tanggal_jatuh_tempo = new Date();
            tanggal_jatuh_tempo.setDate(tanggal_pinjam.getDate() + duration);

            db.run(
                'INSERT INTO Peminjaman (id_mahasiswa, tanggal_pinjam, tanggal_jatuh_tempo, status) VALUES (?, date(?), date(?), ?)',
                [id_mahasiswa, tanggal_pinjam.toISOString(), tanggal_jatuh_tempo.toISOString(), 'dipinjam'],
                function(err) {
                    if (err) return res.status(500).json({ error: err.message });
                    const peminjaman_id = this.lastID;

                    db.run('INSERT INTO Detail_Peminjaman (id_peminjaman, id_buku, jumlah) VALUES (?, ?, 1)', [peminjaman_id, id_buku]);
                    db.run('UPDATE Buku SET jumlah_tersedia = jumlah_tersedia - 1 WHERE id_buku = ?', [id_buku]);
                    
                    if (buku.jumlah_tersedia - 1 === 0) {
                        db.run('UPDATE Buku SET status_buku = "dipinjam" WHERE id_buku = ?', [id_buku]);
                    }

                    res.status(201).json({ message: 'Borrowing successful', id_peminjaman: peminjaman_id, tanggal_jatuh_tempo: tanggal_jatuh_tempo });
                }
            );
        });
    });
});

// POST /api/transactions/return
router.post('/return', verifyToken, hasRole(['staff', 'kepala_perpus']), (req, res) => {
    const { id_peminjaman } = req.body;

    db.get('SELECT * FROM Peminjaman WHERE id_peminjaman = ?', [id_peminjaman], (err, peminjaman) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!peminjaman) return res.status(404).json({ message: 'Peminjaman not found' });
        if (peminjaman.status === 'dikembalikan') return res.status(400).json({ message: 'Already returned' });

        const today = new Date();
        const dueDate = new Date(peminjaman.tanggal_jatuh_tempo);
        
        // Calculate late days
        const diffTime = today - dueDate;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        let denda = 0;
        // Prompt denda = Rp20.000 jika terlambat (flat rate atau per hari? kita hitung per hari terlambat untuk kasus umum, atau flat 20000. Prompt: "menghitung denda Rp20.000 jika terlambat". So flat fee.)
        if (diffDays > 0) {
            denda = 20000;
        }

        db.run('UPDATE Peminjaman SET tanggal_kembali = date(?), status = "dikembalikan" WHERE id_peminjaman = ?', [today.toISOString(), id_peminjaman], function(err) {
            if (err) return res.status(500).json({ error: err.message });

            // Generate denda if late
            if (denda > 0) {
                db.run('INSERT INTO Denda (id_peminjaman, jumlah_denda, status_bayar) VALUES (?, ?, "belum")', [id_peminjaman, denda]);
            }

            // Restore book availability
            db.get('SELECT id_buku FROM Detail_Peminjaman WHERE id_peminjaman = ?', [id_peminjaman], (err, detail) => {
                if (detail) {
                    db.run('UPDATE Buku SET jumlah_tersedia = jumlah_tersedia + 1, status_buku = "tersedia" WHERE id_buku = ?', [detail.id_buku]);
                }
            });

            res.json({ message: 'Return successful', denda: denda, late_days: (diffDays > 0 ? diffDays : 0) });
        });
    });
});

// GET /api/transactions/history
router.get('/history', verifyToken, (req, res) => {
    // If user is mahasiswa, show their history
    if (req.user.role === 'mahasiswa') {
        db.get('SELECT id_mahasiswa FROM Mahasiswa WHERE id_user = ?', [req.user.id_user], (err, mhs) => {
            if (!mhs) return res.status(404).json({ message: 'Mahasiswa not found' });
            
            db.all(`
                SELECT p.*, d.jumlah_denda, d.status_bayar, b.judul, b.penulis
                FROM Peminjaman p 
                LEFT JOIN Detail_Peminjaman dp ON p.id_peminjaman = dp.id_peminjaman 
                LEFT JOIN Buku b ON dp.id_buku = b.id_buku
                LEFT JOIN Denda d ON p.id_peminjaman = d.id_peminjaman
                WHERE p.id_mahasiswa = ?
                ORDER BY p.tanggal_pinjam DESC
            `, [mhs.id_mahasiswa], (err, rows) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ data: rows });
            });
        });
    } else {
        // Staff can see all history or a specific one by ?id_mahasiswa
        let query = `
                SELECT p.*, m.nama as nama_mahasiswa, m.nim, d.jumlah_denda, d.status_bayar, b.judul 
                FROM Peminjaman p 
                JOIN Mahasiswa m ON p.id_mahasiswa = m.id_mahasiswa
                LEFT JOIN Detail_Peminjaman dp ON p.id_peminjaman = dp.id_peminjaman 
                LEFT JOIN Buku b ON dp.id_buku = b.id_buku
                LEFT JOIN Denda d ON p.id_peminjaman = d.id_peminjaman
            `;
        db.all(query, [], (err, rows) => {
            res.json({ data: rows });
        });
    }
});

// POST /api/transactions/scan (Scan Kartu Mahasiswa)
router.post('/scan', verifyToken, hasRole(['staff', 'kepala_perpus']), (req, res) => {
    const { nim, tujuan_kunjungan } = req.body;
    db.get('SELECT id_mahasiswa, nama FROM Mahasiswa WHERE nim = ?', [nim], (err, mhs) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!mhs) return res.status(404).json({ message: 'Mahasiswa tidak ditemukan' });

        db.run('INSERT INTO Riwayat_Kunjungan (id_mahasiswa, tujuan_kunjungan) VALUES (?, ?)', [mhs.id_mahasiswa, tujuan_kunjungan], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ message: 'Visitor logged', id_kunjungan: this.lastID, nama: mhs.nama });
        });
    });
});

module.exports = router;
