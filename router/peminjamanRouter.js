
const express = require('express');
const router = express.Router();

const peminjamanController = require('../controller/peminjamanController');

// POST mengajukan peminjaman online
router.post('/', peminjamanController.ajukanPeminjaman);

// GET mengecek status peminjaman
router.get('/cek/:kode_peminjaman', peminjamanController.cekPeminjaman);

// GET menampilkan semua peminjaman (Admin)
router.get('/admin', peminjamanController.getSemuaPeminjaman);

router.get('/admin/menunggu', peminjamanController.getPeminjamanMenunggu);

router.put(
    '/admin/setujui/:id_peminjaman',
    peminjamanController.setujuiPeminjaman
);

// PUT menolak pengajuan peminjaman (Admin)
router.put(
    '/admin/tolak/:id_peminjaman',
    peminjamanController.tolakPeminjaman
);

// PUT mengembalikan buku (Admin)
router.put(
    '/admin/kembalikan/:id_peminjaman',
    peminjamanController.kembalikanPeminjaman
);

// POST mencatat peminjaman offline (Admin)
router.post(
    '/admin/offline',
    peminjamanController.tambahPeminjamanOffline
);

// GET daftar peminjaman yang terlambat (Admin)
router.get(
    '/admin/terlambat',
    peminjamanController.getPeminjamanTerlambat
);

module.exports = router;