
const express = require('express');

// Koneksi database
const db = require('./config/connection');

// Memanggil router buku
const bukuRouter = require('./router/bukuRouter');

// Memanggil router kategori
const kategoriRouter = require('./router/kategoriRouter');

// Memanggil router anggota
const anggotaRouter = require('./router/anggotaRouter');

// Memanggil router peminjaman
const peminjamanRouter = require('./router/peminjamanRouter');

// Memanggil router detail peminjaman
const detailPeminjamanRouter = require('./router/detailPeminjamanRouter');

// Memanggil middleware logging
const logging = require('./middleware/logging');

// Membuat aplikasi Express
const app = express();

// Middleware untuk membaca JSON dari Postman
app.use(express.json());

// Middleware logging
app.use(logging);

// Menghubungkan router buku
app.use('/buku', bukuRouter);
app.use('/admin/buku', bukuRouter);

// Menghubungkan router kategori
app.use('/', kategoriRouter);

// Menghubungkan router anggota
app.use('/admin/anggota', anggotaRouter);

// Menghubungkan router peminjaman
app.use('/peminjaman', peminjamanRouter);

// Menghubungkan router detail peminjaman
app.use('/admin/peminjaman', detailPeminjamanRouter);

// Menghubungkan router peminjaman admin
app.use('/admin', peminjamanRouter);

// Menjalankan server
app.listen(3000, () => {
    console.log('Server berjalan di http://localhost:3000');
});
