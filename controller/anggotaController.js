
const db = require('../config/connection');

// 1. Menampilkan semua anggota
const getSemuaAnggota = (req, res) => {
    const sql = 'SELECT * FROM anggota';

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal menampilkan anggota',
                error: err
            });
        }

        res.json({
            pesan: 'Data anggota berhasil ditampilkan',
            jumlah: result.length,
            data: result
        });
    });
};

// 2. Menampilkan anggota berdasarkan ID
const getAnggotaById = (req, res) => {
    const id = req.params.id_anggota;

    const sql = 'SELECT * FROM anggota WHERE id_anggota = ?';

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal mengambil data anggota',
                error: err
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                pesan: 'Anggota tidak ditemukan'
            });
        }

        res.json({
            pesan: 'Detail anggota berhasil ditampilkan',
            data: result[0]
        });
    });
};

// 3. Menambahkan anggota
const tambahAnggota = (req, res) => {
    const {
        nama,
        alamat,
        no_telepon,
        email,
        tanggal_daftar
    } = req.body;

    const sql = `
        INSERT INTO anggota
        (nama, alamat, no_telepon, email, tanggal_daftar)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [nama, alamat, no_telepon, email, tanggal_daftar],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    pesan: 'Gagal menambahkan anggota',
                    error: err
                });
            }

            res.status(201).json({
                pesan: 'Anggota berhasil ditambahkan',
                id_anggota: result.insertId
            });
        }
    );
};

// 4. Mengubah data anggota
const updateAnggota = (req, res) => {
    const id = req.params.id_anggota;

    const {
        nama,
        alamat,
        no_telepon,
        email,
        tanggal_daftar
    } = req.body;

    const sql = `
        UPDATE anggota
        SET nama = ?,
            alamat = ?,
            no_telepon = ?,
            email = ?,
            tanggal_daftar = ?
        WHERE id_anggota = ?
    `;

    db.query(
        sql,
        [nama, alamat, no_telepon, email, tanggal_daftar, id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    pesan: 'Gagal mengubah data anggota',
                    error: err
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    pesan: 'Anggota tidak ditemukan'
                });
            }

            res.json({
                pesan: 'Data anggota berhasil diperbarui'
            });
        }
    );
};

// 5. Menghapus anggota
const hapusAnggota = (req, res) => {
    const id = req.params.id_anggota;

    const sql = 'DELETE FROM anggota WHERE id_anggota = ?';

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal menghapus anggota',
                error: err
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                pesan: 'Anggota tidak ditemukan'
            });
        }

        res.json({
            pesan: 'Anggota berhasil dihapus'
        });
    });
};

// Mengekspor semua fungsi
module.exports = {
    getSemuaAnggota,
    getAnggotaById,
    tambahAnggota,
    updateAnggota,
    hapusAnggota
};