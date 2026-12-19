
const db = require('../config/connection');

// 1. Menampilkan daftar buku dalam transaksi peminjaman
const getDetailPeminjaman = (req, res) => {
    const idPeminjaman = req.params.id_peminjaman;

    const sql = `
        SELECT
            dp.id_detail,
            dp.id_peminjaman,
            dp.id_buku,
            b.judul,
            dp.jumlah,
            dp.tanggal_kembali
        FROM detail_peminjaman dp
        JOIN buku b ON dp.id_buku = b.id_buku
        WHERE dp.id_peminjaman = ?
    `;

    db.query(sql, [idPeminjaman], (err, hasil) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal mengambil detail peminjaman',
                error: err
            });
        }

        res.json({
            pesan: 'Detail peminjaman berhasil ditampilkan',
            data: hasil
        });
    });
};

module.exports = {
    getDetailPeminjaman
};