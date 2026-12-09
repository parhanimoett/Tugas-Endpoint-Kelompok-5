
const db = require('../config/connection');

// GET: Menampilkan semua data buku
const getSemuaBuku = (req, res) => {
    const sql = `
        SELECT
            buku.*,
            kategori.nama_kategori
        FROM buku
        LEFT JOIN kategori
        ON buku.id_kategori = kategori.id_kategori
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal mengambil data buku',
                error: err
            });
        }

        res.status(200).json({
            pesan: 'Data buku berhasil ditampilkan',
            jumlah: result.length,
            data: result
        });
    });
};

// GET: Menampilkan detail buku berdasarkan ID
const getBukuById = (req, res) => {
    const id = req.params.id_buku;

    const sql = `
        SELECT
            buku.*,
            kategori.nama_kategori
        FROM buku
        LEFT JOIN kategori
        ON buku.id_kategori = kategori.id_kategori
        WHERE buku.id_buku = ?
    `;

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal mengambil detail buku',
                error: err
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                pesan: 'Buku tidak ditemukan'
            });
        }

        res.status(200).json({
            pesan: 'Detail buku berhasil ditampilkan',
            data: result[0]
        });
    });
};

// GET: Menampilkan buku terbaru
const getBukuTerbaru = (req, res) => {
    const sql = `
        SELECT
            buku.*,
            kategori.nama_kategori
        FROM buku
        LEFT JOIN kategori
        ON buku.id_kategori = kategori.id_kategori
        ORDER BY buku.tahun_terbit DESC
        LIMIT 5
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal mengambil data buku terbaru',
                error: err
            });
        }

        res.status(200).json({
            pesan: 'Data buku terbaru berhasil ditampilkan',
            jumlah: result.length,
            data: result
        });
    });
};

// GET: Menampilkan buku populer
const getBukuPopuler = (req, res) => {
    const sql = `
        SELECT
            buku.*,
            kategori.nama_kategori,
            COALESCE(SUM(detail_peminjaman.jumlah), 0) AS total_dipinjam
        FROM buku
        LEFT JOIN kategori
            ON buku.id_kategori = kategori.id_kategori
        LEFT JOIN detail_peminjaman
            ON buku.id_buku = detail_peminjaman.id_buku
        GROUP BY buku.id_buku
        ORDER BY total_dipinjam DESC
        LIMIT 5
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal mengambil data buku populer',
                error: err
            });
        }

        res.status(200).json({
            pesan: 'Data buku populer berhasil ditampilkan',
            jumlah: result.length,
            data: result
        });
    });
};

// POST: Menambahkan buku baru
const tambahBuku = (req, res) => {
    const {
        id_kategori,
        judul,
        penulis,
        penerbit,
        tahun_terbit,
        stok
    } = req.body;

    const sql = `
        INSERT INTO buku
        (id_kategori, judul, penulis, penerbit, tahun_terbit, stok)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [id_kategori, judul, penulis, penerbit, tahun_terbit, stok],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    pesan: 'Gagal menambahkan buku',
                    error: err
                });
            }

            res.status(201).json({
                pesan: 'Buku berhasil ditambahkan',
                id_buku: result.insertId
            });
        }
    );
};

// PUT: Mengubah data buku
const updateBuku = (req, res) => {
    const id = req.params.id_buku;

    const {
        id_kategori,
        judul,
        penulis,
        penerbit,
        tahun_terbit,
        stok
    } = req.body;

    const sql = `
        UPDATE buku
        SET
            id_kategori = ?,
            judul = ?,
            penulis = ?,
            penerbit = ?,
            tahun_terbit = ?,
            stok = ?
        WHERE id_buku = ?
    `;

    db.query(
        sql,
        [id_kategori, judul, penulis, penerbit, tahun_terbit, stok, id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    pesan: 'Gagal mengubah data buku',
                    error: err
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    pesan: 'Buku tidak ditemukan'
                });
            }

            res.status(200).json({
                pesan: 'Data buku berhasil diubah'
            });
        }
    );
};

// DELETE: Menghapus data buku
const deleteBuku = (req, res) => {
    const id = req.params.id_buku;

    const sql = `
        DELETE FROM buku
        WHERE id_buku = ?
    `;

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal menghapus data buku',
                error: err
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                pesan: 'Buku tidak ditemukan'
            });
        }

        res.status(200).json({
            pesan: 'Data buku berhasil dihapus'
        });
    });
};


module.exports = {
    getSemuaBuku,
    getBukuById,
    getBukuTerbaru,
    getBukuPopuler,
    tambahBuku,
    updateBuku,
    deleteBuku
};