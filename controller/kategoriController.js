
const db = require('../config/connection');

// 1. Menampilkan semua kategori
const getSemuaKategori = (req, res) => {
    const sql = 'SELECT * FROM kategori';

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal menampilkan kategori',
                error: err
            });
        }

        res.json({
            pesan: 'Data kategori berhasil ditampilkan',
            jumlah: result.length,
            data: result
        });
    });
};

// 2. Menampilkan kategori berdasarkan ID
const getKategoriById = (req, res) => {
    const id = req.params.id_kategori;

    const sql = 'SELECT * FROM kategori WHERE id_kategori = ?';

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal mengambil kategori',
                error: err
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                pesan: 'Kategori tidak ditemukan'
            });
        }

        res.json({
            pesan: 'Detail kategori berhasil ditampilkan',
            data: result[0]
        });
    });
};

// 3. Menambahkan kategori
const tambahKategori = (req, res) => {
    const { nama_kategori, deskripsi } = req.body;

    const sql = `
        INSERT INTO kategori (nama_kategori, deskripsi)
        VALUES (?, ?)
    `;

    db.query(sql, [nama_kategori, deskripsi], (err, result) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal menambahkan kategori',
                error: err
            });
        }

        res.status(201).json({
            pesan: 'Kategori berhasil ditambahkan',
            id_kategori: result.insertId
        });
    });
};

// 4. Mengubah kategori
const updateKategori = (req, res) => {
    const id = req.params.id_kategori;
    const { nama_kategori, deskripsi } = req.body;

    const sql = `
        UPDATE kategori
        SET nama_kategori = ?, deskripsi = ?
        WHERE id_kategori = ?
    `;

    db.query(sql, [nama_kategori, deskripsi, id], (err, result) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal mengubah kategori',
                error: err
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                pesan: 'Kategori tidak ditemukan'
            });
        }

        res.json({
            pesan: 'Kategori berhasil diperbarui'
        });
    });
};

// 5. Menghapus kategori
const hapusKategori = (req, res) => {
    const id = req.params.id_kategori;

    const sql = 'DELETE FROM kategori WHERE id_kategori = ?';

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal menghapus kategori',
                error: err
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                pesan: 'Kategori tidak ditemukan'
            });
        }

        res.json({
            pesan: 'Kategori berhasil dihapus'
        });
    });
};

module.exports = {
    getSemuaKategori,
    getKategoriById,
    tambahKategori,
    updateKategori,
    hapusKategori
};