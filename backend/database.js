const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, 'library.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to database:', err.message);
    } else {
        console.log('Connected to SQLite database.');
        initializeDatabase();
    }
});

function initializeDatabase() {
    db.serialize(() => {
        // User Table
        db.run(`CREATE TABLE IF NOT EXISTS User (
            id_user INTEGER PRIMARY KEY AUTOINCREMENT,
            nama TEXT NOT NULL,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT CHECK( role IN ('mahasiswa', 'staff', 'kepala_perpus', 'teknisi') ) NOT NULL,
            status TEXT DEFAULT 'aktif',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Mahasiswa Table
        db.run(`CREATE TABLE IF NOT EXISTS Mahasiswa (
            id_mahasiswa INTEGER PRIMARY KEY AUTOINCREMENT,
            nim TEXT UNIQUE NOT NULL,
            nama TEXT NOT NULL,
            fakultas TEXT,
            prodi TEXT,
            email TEXT,
            id_user INTEGER,
            FOREIGN KEY(id_user) REFERENCES User(id_user)
        )`);

        // Staff Table
        db.run(`CREATE TABLE IF NOT EXISTS Staff (
            id_staff INTEGER PRIMARY KEY AUTOINCREMENT,
            nama_staff TEXT NOT NULL,
            jabatan TEXT,
            email TEXT,
            id_user INTEGER,
            FOREIGN KEY(id_user) REFERENCES User(id_user)
        )`);

        // Kategori Buku Table
        db.run(`CREATE TABLE IF NOT EXISTS Kategori_Buku (
            id_kategori INTEGER PRIMARY KEY AUTOINCREMENT,
            nama_kategori TEXT NOT NULL
        )`);

        // Buku Table
        db.run(`CREATE TABLE IF NOT EXISTS Buku (
            id_buku INTEGER PRIMARY KEY AUTOINCREMENT,
            judul TEXT NOT NULL,
            penulis TEXT NOT NULL,
            penerbit TEXT,
            tahun_terbit INTEGER,
            isbn TEXT,
            id_kategori INTEGER,
            jumlah_total INTEGER DEFAULT 1,
            jumlah_tersedia INTEGER DEFAULT 1,
            lokasi_rak TEXT,
            status_buku TEXT DEFAULT 'tersedia',
            FOREIGN KEY(id_kategori) REFERENCES Kategori_Buku(id_kategori)
        )`);

        // Peminjaman Table
        db.run(`CREATE TABLE IF NOT EXISTS Peminjaman (
            id_peminjaman INTEGER PRIMARY KEY AUTOINCREMENT,
            id_mahasiswa INTEGER,
            tanggal_pinjam DATE NOT NULL,
            tanggal_jatuh_tempo DATE NOT NULL,
            tanggal_kembali DATE,
            status TEXT DEFAULT 'dipinjam',
            FOREIGN KEY(id_mahasiswa) REFERENCES Mahasiswa(id_mahasiswa)
        )`);

        // Detail Peminjaman Table
        db.run(`CREATE TABLE IF NOT EXISTS Detail_Peminjaman (
            id_detail INTEGER PRIMARY KEY AUTOINCREMENT,
            id_peminjaman INTEGER,
            id_buku INTEGER,
            jumlah INTEGER DEFAULT 1,
            FOREIGN KEY(id_peminjaman) REFERENCES Peminjaman(id_peminjaman),
            FOREIGN KEY(id_buku) REFERENCES Buku(id_buku)
        )`);

        // Denda Table
        db.run(`CREATE TABLE IF NOT EXISTS Denda (
            id_denda INTEGER PRIMARY KEY AUTOINCREMENT,
            id_peminjaman INTEGER,
            jumlah_denda INTEGER DEFAULT 0,
            status_bayar TEXT DEFAULT 'belum',
            tanggal_bayar DATE,
            FOREIGN KEY(id_peminjaman) REFERENCES Peminjaman(id_peminjaman)
        )`);

        // Riwayat Kunjungan Table
        db.run(`CREATE TABLE IF NOT EXISTS Riwayat_Kunjungan (
            id_kunjungan INTEGER PRIMARY KEY AUTOINCREMENT,
            id_mahasiswa INTEGER,
            tanggal_kunjungan DATETIME DEFAULT CURRENT_TIMESTAMP,
            tujuan_kunjungan TEXT,
            FOREIGN KEY(id_mahasiswa) REFERENCES Mahasiswa(id_mahasiswa)
        )`);

        // Rating Buku Table
        db.run(`CREATE TABLE IF NOT EXISTS Rating_Buku (
            id_rating INTEGER PRIMARY KEY AUTOINCREMENT,
            id_buku INTEGER,
            id_mahasiswa INTEGER,
            rating INTEGER CHECK( rating >= 1 AND rating <= 5 ),
            komentar TEXT,
            FOREIGN KEY(id_buku) REFERENCES Buku(id_buku),
            FOREIGN KEY(id_mahasiswa) REFERENCES Mahasiswa(id_mahasiswa)
        )`);

        // Rekomendasi Buku Table
        db.run(`CREATE TABLE IF NOT EXISTS Rekomendasi_Buku (
            id_rekomendasi INTEGER PRIMARY KEY AUTOINCREMENT,
            id_buku INTEGER,
            direkomendasikan_oleh TEXT,
            alasan TEXT,
            status_tampil TEXT DEFAULT 'aktif',
            FOREIGN KEY(id_buku) REFERENCES Buku(id_buku)
        )`);

        // Notifikasi Table
        db.run(`CREATE TABLE IF NOT EXISTS Notifikasi (
            id_notifikasi INTEGER PRIMARY KEY AUTOINCREMENT,
            id_user INTEGER,
            judul TEXT,
            pesan TEXT,
            status_baca TEXT DEFAULT 'belum',
            tanggal_kirim DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(id_user) REFERENCES User(id_user)
        )`);

        // Poin Membaca Table
        db.run(`CREATE TABLE IF NOT EXISTS Poin_Membaca (
            id_poin INTEGER PRIMARY KEY AUTOINCREMENT,
            id_mahasiswa INTEGER,
            id_buku INTEGER,
            poin INTEGER DEFAULT 0,
            konten_review TEXT,
            tanggal DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(id_mahasiswa) REFERENCES Mahasiswa(id_mahasiswa),
            FOREIGN KEY(id_buku) REFERENCES Buku(id_buku)
        )`);

        console.log('Database tables successfully initialized.');
        
        // Ensure there is at least one admin/staff user and common categories.
        seedDatabase();
    });
}

function seedDatabase() {
    const bcrypt = require('bcryptjs');
    
    // Seed Users
    db.get('SELECT * FROM User LIMIT 1', (err, row) => {
        if (!row) {
            const hash = bcrypt.hashSync('admin123', 8);
            db.run(`INSERT INTO User (nama, username, password, role) VALUES ('Admin Perpus', 'admin', ?, 'staff')`, [hash], function(err) {
                if(!err) {
                    db.run(`INSERT INTO Staff (nama_staff, jabatan, email, id_user) VALUES ('Admin Perpus', 'Staff Admin', 'admin@library.com', ?)`, [this.lastID]);
                }
            });
            
            const hashTek = bcrypt.hashSync('teknisi123', 8);
            db.run(`INSERT INTO User (nama, username, password, role) VALUES ('Teknisi', 'teknisi', ?, 'teknisi')`, [hashTek]);

            const hashKepala = bcrypt.hashSync('kepala123', 8);
            db.run(`INSERT INTO User (nama, username, password, role) VALUES ('Kepala Perpus', 'kepala', ?, 'kepala_perpus')`, [hashKepala]);

            const hashMhs = bcrypt.hashSync('mhs123', 8);
            db.run(`INSERT INTO User (nama, username, password, role) VALUES ('Budi Santoso', 'budi', ?, 'mahasiswa')`, [hashMhs], function(err) {
                if(!err) {
                    db.run(`INSERT INTO Mahasiswa (nim, nama, fakultas, prodi, email, id_user) VALUES ('123456789', 'Budi Santoso', 'Teknik', 'Informatika', 'budi@univ.edu', ?)`, [this.lastID]);
                }
            });
        }
    });

    // Seed Categories
    db.get('SELECT * FROM Kategori_Buku LIMIT 1', (err, row) => {
        if (!row) {
            db.run(`INSERT INTO Kategori_Buku (nama_kategori) VALUES ('Teknologi'), ('Sains'), ('Fiksi'), ('Sejarah')`);
        }
    });

    // Seed Books
    db.get('SELECT * FROM Buku LIMIT 1', (err, row) => {
        if (!row) {
            db.run(`INSERT INTO Buku (judul, penulis, penerbit, tahun_terbit, isbn, id_kategori, jumlah_total, jumlah_tersedia, lokasi_rak) VALUES 
                ('Belajar Pemrograman', 'John Doe', 'Tech Press', 2023, '111-222-333', 1, 5, 5, 'Rak A1'),
                ('Sejarah Dunia', 'Jane Smith', 'History Books', 2021, '444-555-666', 4, 3, 3, 'Rak B2')`);
        }
    });
}

module.exports = db;
