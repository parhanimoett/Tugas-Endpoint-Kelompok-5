
const express = require('express');
const router = express.Router();

const bukuController = require('../controller/bukuController');

// GET semua buku
router.get('/', bukuController.getSemuaBuku);

// GET buku terbaru
router.get('/terbaru', bukuController.getBukuTerbaru);

// GET buku populer
router.get('/populer', bukuController.getBukuPopuler);

// POST menambahkan buku
router.post('/', bukuController.tambahBuku);

// PUT mengubah buku
router.put('/:id_buku', bukuController.updateBuku);

// DELETE menghapus buku
router.delete('/:id_buku', bukuController.deleteBuku);

// GET detail buku berdasarkan ID
router.get('/:id_buku', bukuController.getBukuById);

module.exports = router;