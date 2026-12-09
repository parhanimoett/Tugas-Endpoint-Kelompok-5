
const mysql = require('mysql2');

// Membuat koneksi ke database
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'db_perpustakaan'
});

// Memeriksa koneksi database
db.connect((err) => {
    if (err) {
        console.error('Koneksi database gagal:', err);
        return;
    }

    console.log('Berhasil terhubung ke database!');
});

// Mengekspor koneksi agar bisa digunakan file lain
module.exports = db;