
const express = require('express');

// Koneksi database
const db = require('./config/connection');

// Memanggil router buku
const bukuRouter = require('./router/bukuRouter');

// Membuat aplikasi Express
const app = express();

// Middleware untuk membaca JSON dari Postman
app.use(express.json());

// Menghubungkan router buku
app.use('/buku', bukuRouter);
app.use('/admin/buku', bukuRouter);

// Menjalankan server
app.listen(3000, () => {
    console.log('Server berjalan di http://localhost:3000');
});
