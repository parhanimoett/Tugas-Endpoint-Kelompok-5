
const express = require('express');
const router = express.Router();

const anggotaController = require('../controller/anggotaController');

// Memanggil middleware
const autentikasi = require('../middleware/autentikasi');
const otorisasi = require('../middleware/otorisasi');

// Semua endpoint anggota hanya untuk admin
router.use(autentikasi);
router.use(otorisasi(['admin']));

// GET menampilkan semua anggota
router.get('/', anggotaController.getSemuaAnggota);

// GET detail anggota berdasarkan ID
router.get('/:id_anggota', anggotaController.getAnggotaById);

// POST menambahkan anggota
router.post('/', anggotaController.tambahAnggota);

// PUT mengubah data anggota
router.put('/:id_anggota', anggotaController.updateAnggota);

// DELETE menghapus anggota
router.delete('/:id_anggota', anggotaController.hapusAnggota);

module.exports = router;