
const express = require('express');
const router = express.Router();

const kategoriController = require('../controller/kategoriController');

// GET menampilkan semua kategori
router.get('/kategori', kategoriController.getSemuaKategori);

// GET detail kategori berdasarkan ID
router.get('/kategori/:id_kategori', kategoriController.getKategoriById);

// POST menambahkan kategori (admin)
router.post('/admin/kategori', kategoriController.tambahKategori);

// PUT mengubah kategori (admin)
router.put('/admin/kategori/:id_kategori', kategoriController.updateKategori);

// DELETE menghapus kategori (admin)
router.delete('/admin/kategori/:id_kategori', kategoriController.hapusKategori);

module.exports = router;
