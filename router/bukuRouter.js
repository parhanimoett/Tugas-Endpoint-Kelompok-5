
const express = require('express');
const router = express.Router();

const bukuController = require('../controller/bukuController');

// Memanggil middleware
const autentikasi = require('../middleware/autentikasi');
const otorisasi = require('../middleware/otorisasi');

// GET semua buku (Admin dan Anggota)
router.get(
    '/',
    autentikasi,
    otorisasi(['admin', 'anggota']),
    bukuController.getSemuaBuku
);

// GET buku terbaru (Admin dan Anggota)
router.get(
    '/terbaru',
    autentikasi,
    otorisasi(['admin', 'anggota']),
    bukuController.getBukuTerbaru
);

// GET buku populer (Admin dan Anggota)
router.get(
    '/populer',
    autentikasi,
    otorisasi(['admin', 'anggota']),
    bukuController.getBukuPopuler
);

// POST menambahkan buku (Admin saja)
router.post(
    '/',
    autentikasi,
    otorisasi(['admin']),
    bukuController.tambahBuku
);

// PUT mengubah buku (Admin saja)
router.put(
    '/:id_buku',
    autentikasi,
    otorisasi(['admin']),
    bukuController.updateBuku
);

// DELETE menghapus buku (Admin saja)
router.delete(
    '/:id_buku',
    autentikasi,
    otorisasi(['admin']),
    bukuController.deleteBuku
);

// GET detail buku berdasarkan ID (Admin dan Anggota)
router.get(
    '/:id_buku',
    autentikasi,
    otorisasi(['admin', 'anggota']),
    bukuController.getBukuById
);

module.exports = router;