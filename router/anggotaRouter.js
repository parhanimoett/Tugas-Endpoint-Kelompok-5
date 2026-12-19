
const express = require('express');
const router = express.Router();

const anggotaController = require('../controller/anggotaController');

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