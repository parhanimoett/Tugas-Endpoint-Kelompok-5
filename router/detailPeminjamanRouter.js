
const express = require('express');
const router = express.Router();

const detailPeminjamanController = require('../controller/detailPeminjamanController');

// Menampilkan detail buku dalam transaksi peminjaman
router.get(
    '/:id_peminjaman/detail',
    detailPeminjamanController.getDetailPeminjaman
);

module.exports = router;