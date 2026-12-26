
const express = require('express');
const router = express.Router();

const kategoriController = require('../controller/kategoriController');

// Memanggil middleware
const autentikasi = require('../middleware/autentikasi');
const otorisasi = require('../middleware/otorisasi');

// GET semua kategori (Admin dan Anggota)
router.get(
    '/kategori',
    autentikasi,
    otorisasi(['admin', 'anggota']),
    kategoriController.getSemuaKategori
);

// GET detail kategori (Admin dan Anggota)
router.get(
    '/kategori/:id_kategori',
    autentikasi,
    otorisasi(['admin', 'anggota']),
    kategoriController.getKategoriById
);

// POST menambahkan kategori (Admin saja)
router.post(
    '/admin/kategori',
    autentikasi,
    otorisasi(['admin']),
    kategoriController.tambahKategori
);

// PUT mengubah kategori (Admin saja)
router.put(
    '/admin/kategori/:id_kategori',
    autentikasi,
    otorisasi(['admin']),
    kategoriController.updateKategori
);

// DELETE menghapus kategori (Admin saja)
router.delete(
    '/admin/kategori/:id_kategori',
    autentikasi,
    otorisasi(['admin']),
    kategoriController.hapusKategori
);

module.exports = router;