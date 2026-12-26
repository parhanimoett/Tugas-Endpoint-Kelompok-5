
const express = require('express');
const router = express.Router();

const detailPeminjamanController = require('../controller/detailPeminjamanController');

// Memanggil middleware
const autentikasi = require('../middleware/autentikasi');
const otorisasi = require('../middleware/otorisasi');

// GET detail transaksi peminjaman (Admin saja)
router.get(
    '/:id_peminjaman/detail',
    autentikasi,
    otorisasi(['admin']),
    detailPeminjamanController.getDetailPeminjaman
);

module.exports = router;