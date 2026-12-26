
const express = require('express');
const router = express.Router();

const peminjamanController = require('../controller/peminjamanController');

// Memanggil middleware
const autentikasi = require('../middleware/autentikasi');
const otorisasi = require('../middleware/otorisasi');

// POST mengajukan peminjaman online (Anggota)
router.post(
    '/',
    autentikasi,
    otorisasi(['anggota']),
    peminjamanController.ajukanPeminjaman
);

// GET mengecek status peminjaman (Anggota)
router.get(
    '/cek/:kode_peminjaman',
    autentikasi,
    otorisasi(['anggota']),
    peminjamanController.cekPeminjaman
);

// GET menampilkan semua peminjaman (Admin)
router.get(
    '/admin',
    autentikasi,
    otorisasi(['admin']),
    peminjamanController.getSemuaPeminjaman
);

// GET peminjaman yang menunggu (Admin)
router.get(
    '/admin/menunggu',
    autentikasi,
    otorisasi(['admin']),
    peminjamanController.getPeminjamanMenunggu
);

// PUT menyetujui peminjaman (Admin)
router.put(
    '/admin/setujui/:id_peminjaman',
    autentikasi,
    otorisasi(['admin']),
    peminjamanController.setujuiPeminjaman
);

// PUT menolak peminjaman (Admin)
router.put(
    '/admin/tolak/:id_peminjaman',
    autentikasi,
    otorisasi(['admin']),
    peminjamanController.tolakPeminjaman
);

// PUT mengembalikan buku (Admin)
router.put(
    '/admin/kembalikan/:id_peminjaman',
    autentikasi,
    otorisasi(['admin']),
    peminjamanController.kembalikanPeminjaman
);

// POST mencatat peminjaman offline (Admin)
router.post(
    '/admin/offline',
    autentikasi,
    otorisasi(['admin']),
    peminjamanController.tambahPeminjamanOffline
);

// GET peminjaman terlambat (Admin)
router.get(
    '/admin/terlambat',
    autentikasi,
    otorisasi(['admin']),
    peminjamanController.getPeminjamanTerlambat
);

module.exports = router;
