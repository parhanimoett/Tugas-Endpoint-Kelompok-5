
const session = require('express-session');
const express = require('express');

// Koneksi database
const db = require('./config/connection');

// Memanggil router
const bukuRouter = require('./router/bukuRouter');
const kategoriRouter = require('./router/kategoriRouter');
const anggotaRouter = require('./router/anggotaRouter');
const peminjamanRouter = require('./router/peminjamanRouter');
const detailPeminjamanRouter = require('./router/detailPeminjamanRouter');
const authRouter = require('./router/authRouter');

// Memanggil middleware
const logging = require('./middleware/logging');
const autentikasi = require('./middleware/autentikasi');
const otorisasi = require('./middleware/otorisasi');

// Membuat aplikasi Express
const app = express();

// Middleware untuk membaca JSON
app.use(express.json());

// Middleware session
app.use(session({
    secret: 'perpustakaan-rahasia',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 60 * 60 * 1000
    }
}));

// Middleware logging
app.use(logging);

// Router autentikasi
app.use('/auth', authRouter);

// Router buku
app.use('/buku', bukuRouter);

// Router buku khusus admin
app.use(
    '/admin/buku',
    autentikasi,
    otorisasi(['admin']),
    bukuRouter
);

// Router kategori
app.use('/', kategoriRouter);

// Router anggota khusus admin
app.use(
    '/admin/anggota',
    autentikasi,
    otorisasi(['admin']),
    anggotaRouter
);

// Router peminjaman anggota
app.use('/peminjaman', peminjamanRouter);

// Router detail peminjaman khusus admin
app.use(
    '/admin/peminjaman',
    autentikasi,
    otorisasi(['admin']),
    detailPeminjamanRouter
);

// Router peminjaman khusus admin
app.use(
    '/admin',
    autentikasi,
    otorisasi(['admin']),
    peminjamanRouter
);

// Menjalankan server
app.listen(3000, () => {
    console.log('Server berjalan di http://localhost:3000');
});
