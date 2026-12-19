
const db = require('../config/connection');

// 1. Mengajukan peminjaman online
const ajukanPeminjaman = (req, res) => {
    const { id_anggota, daftar_buku } = req.body;

    // Memeriksa data yang dikirim
    if (!id_anggota || !Array.isArray(daftar_buku) || daftar_buku.length === 0) {
        return res.status(400).json({
            pesan: 'ID anggota dan daftar buku wajib diisi'
        });
    }

    // Menghitung jumlah buku yang diajukan
    let totalBuku = 0;

    for (let buku of daftar_buku) {
        if (!buku.id_buku || !Number.isInteger(buku.jumlah) || buku.jumlah < 1) {
            return res.status(400).json({
                pesan: 'Data buku atau jumlah buku tidak valid'
            });
        }

        totalBuku += buku.jumlah;
    }

    if (totalBuku > 2) {
        return res.status(400).json({
            pesan: 'Maksimal peminjaman adalah 2 buku'
        });
    }

    // Memeriksa apakah anggota terdaftar
    const sqlAnggota = 'SELECT * FROM anggota WHERE id_anggota = ?';

    db.query(sqlAnggota, [id_anggota], (err, hasilAnggota) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal memeriksa anggota',
                error: err
            });
        }

        if (hasilAnggota.length === 0) {
            return res.status(404).json({
                pesan: 'Anggota tidak ditemukan'
            });
        }

        // Memulai transaksi database
        db.beginTransaction((err) => {
            if (err) {
                return res.status(500).json({
                    pesan: 'Gagal memulai transaksi'
                });
            }

            // Membuat kode peminjaman
            const kode = 'PJM' + Date.now();

            const sqlPeminjaman = `
                INSERT INTO peminjaman
                (id_anggota, kode_peminjaman, metode_peminjaman,
                tanggal_pengajuan, status)
                VALUES (?, ?, 'Online', CURDATE(), 'Menunggu')
            `;

            db.query(
                sqlPeminjaman,
                [id_anggota, kode],
                (err, hasilPeminjaman) => {
                    if (err) {
                        return db.rollback(() => {
                            res.status(500).json({
                                pesan: 'Gagal membuat pengajuan peminjaman',
                                error: err
                            });
                        });
                    }

                    const idPeminjaman = hasilPeminjaman.insertId;

                    // Menambahkan buku ke detail peminjaman
                    const tambahDetail = (index) => {
                        if (index >= daftar_buku.length) {
                            return db.commit((err) => {
                                if (err) {
                                    return db.rollback(() => {
                                        res.status(500).json({
                                            pesan: 'Gagal menyimpan peminjaman'
                                        });
                                    });
                                }

                                res.status(201).json({
                                    pesan: 'Pengajuan peminjaman berhasil',
                                    kode_peminjaman: kode,
                                    status: 'Menunggu',
                                    jumlah_buku: totalBuku
                                });
                            });
                        }

                        const buku = daftar_buku[index];

                        const sqlBuku = `
                            SELECT stok FROM buku
                            WHERE id_buku = ?
                        `;

                        db.query(sqlBuku, [buku.id_buku], (err, hasilBuku) => {
                            if (err || hasilBuku.length === 0) {
                                return db.rollback(() => {
                                    res.status(err ? 500 : 404).json({
                                        pesan: err
                                            ? 'Gagal memeriksa buku'
                                            : 'Buku tidak ditemukan'
                                    });
                                });
                            }

                            if (hasilBuku[0].stok < buku.jumlah) {
                                return db.rollback(() => {
                                    res.status(400).json({
                                        pesan: 'Stok buku tidak mencukupi'
                                    });
                                });
                            }

                            const sqlDetail = `
                                INSERT INTO detail_peminjaman
                                (id_peminjaman, id_buku, jumlah)
                                VALUES (?, ?, ?)
                            `;

                            db.query(
                                sqlDetail,
                                [idPeminjaman, buku.id_buku, buku.jumlah],
                                (err) => {
                                    if (err) {
                                        return db.rollback(() => {
                                            res.status(500).json({
                                                pesan: 'Gagal menambahkan detail buku'
                                            });
                                        });
                                    }

                                    tambahDetail(index + 1);
                                }
                            );
                        });
                    };

                    tambahDetail(0);
                }
            );
        });
    });
};

// 2. Mengecek status peminjaman berdasarkan kode
const cekPeminjaman = (req, res) => {
    const kode = req.params.kode_peminjaman;

    const sql = `
        SELECT
            peminjaman.*,
            anggota.nama
        FROM peminjaman
        JOIN anggota
            ON peminjaman.id_anggota = anggota.id_anggota
        WHERE peminjaman.kode_peminjaman = ?
    `;

    db.query(sql, [kode], (err, result) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal mengecek peminjaman',
                error: err
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                pesan: 'Kode peminjaman tidak ditemukan'
            });
        }

        res.json({
            pesan: 'Data peminjaman ditemukan',
            data: result[0]
        });
    });
};


// 3. Menampilkan semua data peminjaman (Admin)
const getSemuaPeminjaman = (req, res) => {
    const sql = `
        SELECT
            peminjaman.*,
            anggota.nama
        FROM peminjaman
        JOIN anggota
            ON peminjaman.id_anggota = anggota.id_anggota
        ORDER BY peminjaman.id_peminjaman DESC
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal menampilkan data peminjaman',
                error: err
            });
        }

        res.json({
            pesan: 'Data peminjaman berhasil ditampilkan',
            jumlah: result.length,
            data: result
        });
    });
};

// 4. Menampilkan pengajuan peminjaman yang menunggu (Admin)
const getPeminjamanMenunggu = (req, res) => {
    const sql = `
        SELECT
            peminjaman.*,
            anggota.nama
        FROM peminjaman
        JOIN anggota
            ON peminjaman.id_anggota = anggota.id_anggota
        WHERE peminjaman.status = 'Menunggu'
        ORDER BY peminjaman.id_peminjaman DESC
    `;

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal menampilkan pengajuan peminjaman',
                error: err
            });
        }

        res.json({
            pesan: 'Pengajuan peminjaman yang menunggu berhasil ditampilkan',
            jumlah: result.length,
            data: result
        });
    });
};


// 5. Menyetujui pengajuan peminjaman (Admin)
const setujuiPeminjaman = (req, res) => {
    const idPeminjaman = req.params.id_peminjaman;

    db.beginTransaction((err) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal memulai transaksi'
            });
        }

        // Fungsi untuk membatalkan transaksi jika terjadi kesalahan
        const batalkan = (status, pesan) => {
            db.rollback(() => {
                res.status(status).json({ pesan });
            });
        };

        // Memeriksa pengajuan
        const sqlPengajuan = `
            SELECT *
            FROM peminjaman
            WHERE id_peminjaman = ?
            FOR UPDATE
        `;

        db.query(sqlPengajuan, [idPeminjaman], (err, pengajuan) => {
            if (err) {
                return batalkan(500, 'Gagal memeriksa pengajuan');
            }

            if (pengajuan.length === 0) {
                return batalkan(404, 'Peminjaman tidak ditemukan');
            }

            if (pengajuan[0].status !== 'Menunggu') {
                return batalkan(400, 'Pengajuan sudah diproses');
            }

            const idAnggota = pengajuan[0].id_anggota;

            // Mengunci data anggota agar pengecekan batas pinjaman konsisten
            const sqlKunciAnggota = `
                SELECT id_anggota
                FROM anggota
                WHERE id_anggota = ?
                FOR UPDATE
            `;

            db.query(sqlKunciAnggota, [idAnggota], (err) => {
                if (err) {
                    return batalkan(500, 'Gagal memeriksa anggota');
                }

                // Menghitung buku yang masih dipinjam anggota
                const sqlPinjamanAktif = `
                    SELECT COALESCE(SUM(dp.jumlah), 0) AS total
                    FROM detail_peminjaman dp
                    JOIN peminjaman p
                        ON dp.id_peminjaman = p.id_peminjaman
                    WHERE p.id_anggota = ?
                    AND p.status = 'Dipinjam'
                `;

                db.query(sqlPinjamanAktif, [idAnggota], (err, aktif) => {
                    if (err) {
                        return batalkan(500, 'Gagal memeriksa pinjaman aktif');
                    }

                    // Menghitung jumlah buku dalam pengajuan ini
                    const sqlJumlahPengajuan = `
                        SELECT COALESCE(SUM(jumlah), 0) AS total
                        FROM detail_peminjaman
                        WHERE id_peminjaman = ?
                    `;

                    db.query(sqlJumlahPengajuan, [idPeminjaman], (err, jumlah) => {
                        if (err) {
                            return batalkan(500, 'Gagal menghitung buku');
                        }

                        const totalAktif = Number(aktif[0].total);
                        const totalPengajuan = Number(jumlah[0].total);

                        if (totalPengajuan === 0) {
                            return batalkan(400, 'Tidak ada buku dalam pengajuan');
                        }

                        if (totalAktif + totalPengajuan > 2) {
                            return batalkan(
                                400,
                                'Anggota sudah mencapai batas maksimal 2 buku'
                            );
                        }

                        // Mengambil detail buku dan stoknya
                        const sqlDetail = `
                            SELECT
                                dp.id_buku,
                                dp.jumlah,
                                b.stok
                            FROM detail_peminjaman dp
                            JOIN buku b
                                ON dp.id_buku = b.id_buku
                            WHERE dp.id_peminjaman = ?
                            FOR UPDATE
                        `;

                        db.query(sqlDetail, [idPeminjaman], (err, daftarBuku) => {
                            if (err) {
                                return batalkan(500, 'Gagal memeriksa stok buku');
                            }

                            // Memproses pengurangan stok satu per satu
                            const kurangiStok = (index) => {
                                if (index >= daftarBuku.length) {
                                    // Mengubah status dan tanggal peminjaman
                                    const sqlUpdate = `
                                        UPDATE peminjaman
                                        SET
                                            status = 'Dipinjam',
                                            tanggal_pinjam = CURDATE(),
                                            tanggal_jatuh_tempo =
                                                DATE_ADD(CURDATE(), INTERVAL 14 DAY)
                                        WHERE id_peminjaman = ?
                                    `;

                                    return db.query(
                                        sqlUpdate,
                                        [idPeminjaman],
                                        (err) => {
                                            if (err) {
                                                return batalkan(
                                                    500,
                                                    'Gagal memperbarui peminjaman'
                                                );
                                            }

                                            db.commit((err) => {
                                                if (err) {
                                                    return batalkan(
                                                        500,
                                                        'Gagal menyimpan persetujuan'
                                                    );
                                                }

                                                res.json({
                                                    pesan: 'Peminjaman berhasil disetujui',
                                                    status: 'Dipinjam',
                                                    tanggal_pinjam: 'Hari ini',
                                                    masa_peminjaman: '14 hari',
                                                    tanggal_jatuh_tempo:
                                                        '14 hari setelah tanggal pinjam'
                                                });
                                            });
                                        }
                                    );
                                }

                                const buku = daftarBuku[index];

                                if (Number(buku.stok) < Number(buku.jumlah)) {
                                    return batalkan(
                                        400,
                                        'Stok buku tidak mencukupi'
                                    );
                                }

                                const sqlStok = `
                                    UPDATE buku
                                    SET stok = stok - ?
                                    WHERE id_buku = ?
                                    AND stok >= ?
                                `;

                                db.query(
                                    sqlStok,
                                    [
                                        buku.jumlah,
                                        buku.id_buku,
                                        buku.jumlah
                                    ],
                                    (err, hasil) => {
                                        if (err) {
                                            return batalkan(
                                                500,
                                                'Gagal mengurangi stok buku'
                                            );
                                        }

                                        if (hasil.affectedRows === 0) {
                                            return batalkan(
                                                400,
                                                'Stok buku tidak mencukupi'
                                            );
                                        }

                                        kurangiStok(index + 1);
                                    }
                                );
                            };

                            kurangiStok(0);
                        });
                    });
                });
            });
        });
    });
};


// 6. Menolak pengajuan peminjaman (Admin)
const tolakPeminjaman = (req, res) => {
    const idPeminjaman = req.params.id_peminjaman;
    const { catatan_admin } = req.body;

    const sqlCek = `
        SELECT *
        FROM peminjaman
        WHERE id_peminjaman = ?
    `;

    db.query(sqlCek, [idPeminjaman], (err, hasil) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal memeriksa peminjaman'
            });
        }

        if (hasil.length === 0) {
            return res.status(404).json({
                pesan: 'Peminjaman tidak ditemukan'
            });
        }

        if (hasil[0].status !== 'Menunggu') {
            return res.status(400).json({
                pesan: 'Pengajuan sudah diproses'
            });
        }

        if (!catatan_admin || !catatan_admin.trim()) {
            return res.status(400).json({
                pesan: 'Alasan penolakan wajib diisi'
            });
        }

        const sqlUpdate = `
            UPDATE peminjaman
            SET status = 'Ditolak',
                catatan_admin = ?
            WHERE id_peminjaman = ?
        `;

        db.query(
            sqlUpdate,
            [catatan_admin, idPeminjaman],
            (err) => {
                if (err) {
                    return res.status(500).json({
                        pesan: 'Gagal menolak peminjaman'
                    });
                }

                res.json({
                    pesan: 'Pengajuan peminjaman berhasil ditolak',
                    status: 'Ditolak',
                    catatan_admin: catatan_admin
                });
            }
        );
    });
};


// 7. Mengembalikan buku (Admin)
const kembalikanPeminjaman = (req, res) => {
    const idPeminjaman = req.params.id_peminjaman;

    db.beginTransaction((err) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal memulai transaksi'
            });
        }

        const batalkan = (status, pesan) => {
            db.rollback(() => {
                res.status(status).json({ pesan });
            });
        };

        // Memeriksa data peminjaman
        const sqlCek = `
            SELECT *
            FROM peminjaman
            WHERE id_peminjaman = ?
            FOR UPDATE
        `;

        db.query(sqlCek, [idPeminjaman], (err, hasil) => {
            if (err) {
                return batalkan(500, 'Gagal memeriksa peminjaman');
            }

            if (hasil.length === 0) {
                return batalkan(404, 'Peminjaman tidak ditemukan');
            }

            if (hasil[0].status !== 'Dipinjam') {
                return batalkan(
                    400,
                    'Peminjaman tidak berstatus Dipinjam'
                );
            }

            // Mengambil daftar buku yang belum dikembalikan
            const sqlDetail = `
                SELECT id_buku, jumlah
                FROM detail_peminjaman
                WHERE id_peminjaman = ?
                AND tanggal_kembali IS NULL
                FOR UPDATE
            `;

            db.query(sqlDetail, [idPeminjaman], (err, daftarBuku) => {
                if (err) {
                    return batalkan(500, 'Gagal memeriksa detail buku');
                }

                if (daftarBuku.length === 0) {
                    return batalkan(400, 'Tidak ada buku yang perlu dikembalikan');
                }

                // Mengembalikan stok buku satu per satu
                const tambahStok = (index) => {
                    if (index >= daftarBuku.length) {

                        // Mencatat tanggal pengembalian
                        const sqlUpdateDetail = `
                            UPDATE detail_peminjaman
                            SET tanggal_kembali = CURDATE()
                            WHERE id_peminjaman = ?
                            AND tanggal_kembali IS NULL
                        `;

                        return db.query(
                            sqlUpdateDetail,
                            [idPeminjaman],
                            (err) => {
                                if (err) {
                                    return batalkan(
                                        500,
                                        'Gagal mencatat pengembalian buku'
                                    );
                                }

                                // Mengubah status peminjaman
                                const sqlUpdatePeminjaman = `
                                    UPDATE peminjaman
                                    SET status = 'Selesai'
                                    WHERE id_peminjaman = ?
                                `;

                                db.query(
                                    sqlUpdatePeminjaman,
                                    [idPeminjaman],
                                    (err) => {
                                        if (err) {
                                            return batalkan(
                                                500,
                                                'Gagal memperbarui status peminjaman'
                                            );
                                        }

                                        db.commit((err) => {
                                            if (err) {
                                                return batalkan(
                                                    500,
                                                    'Gagal menyimpan pengembalian'
                                                );
                                            }

                                            res.json({
                                                pesan: 'Buku berhasil dikembalikan',
                                                status: 'Selesai',
                                                jumlah_jenis_buku: daftarBuku.length,
                                                tanggal_kembali: 'Hari ini'
                                            });
                                        });
                                    }
                                );
                            }
                        );
                    }

                    const buku = daftarBuku[index];

                    const sqlStok = `
                        UPDATE buku
                        SET stok = stok + ?
                        WHERE id_buku = ?
                    `;

                    db.query(
                        sqlStok,
                        [buku.jumlah, buku.id_buku],
                        (err) => {
                            if (err) {
                                return batalkan(
                                    500,
                                    'Gagal mengembalikan stok buku'
                                );
                            }

                            tambahStok(index + 1);
                        }
                    );
                };

                tambahStok(0);
            });
        });
    });
};


// 8. Mencatat peminjaman offline (Admin)
const tambahPeminjamanOffline = (req, res) => {
    const { id_anggota, daftar_buku, catatan_admin } = req.body || {};

    // Memeriksa data yang dikirim
    if (!id_anggota || !Array.isArray(daftar_buku) || daftar_buku.length === 0) {
        return res.status(400).json({
            pesan: 'ID anggota dan daftar buku wajib diisi'
        });
    }

    // Memeriksa setiap buku
    let totalBuku = 0;

    for (const buku of daftar_buku) {
        if (
            !buku.id_buku ||
            !Number.isInteger(Number(buku.jumlah)) ||
            Number(buku.jumlah) <= 0
        ) {
            return res.status(400).json({
                pesan: 'ID buku dan jumlah harus valid'
            });
        }

        totalBuku += Number(buku.jumlah);
    }

    if (totalBuku > 2) {
        return res.status(400).json({
            pesan: 'Maksimal peminjaman adalah 2 buku'
        });
    }

    // Menggabungkan jika ID buku yang sama dikirim lebih dari sekali
    const daftarGabungan = {};

    for (const buku of daftar_buku) {
        const id = Number(buku.id_buku);
        daftarGabungan[id] = (daftarGabungan[id] || 0) + Number(buku.jumlah);
    }

    const bukuUnik = Object.keys(daftarGabungan).map(id => ({
        id_buku: Number(id),
        jumlah: daftarGabungan[id]
    }));

    db.beginTransaction((err) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal memulai transaksi'
            });
        }

        const batalkan = (status, pesan) => {
            db.rollback(() => {
                res.status(status).json({ pesan });
            });
        };

        // Mengunci dan memeriksa anggota
        const sqlAnggota = `
            SELECT id_anggota
            FROM anggota
            WHERE id_anggota = ?
            FOR UPDATE
        `;

        db.query(sqlAnggota, [id_anggota], (err, anggota) => {
            if (err) {
                return batalkan(500, 'Gagal memeriksa anggota');
            }

            if (anggota.length === 0) {
                return batalkan(404, 'Anggota tidak ditemukan');
            }

            // Menghitung buku yang masih dipinjam anggota
            const sqlAktif = `
                SELECT COALESCE(SUM(dp.jumlah), 0) AS total
                FROM detail_peminjaman dp
                JOIN peminjaman p
                    ON dp.id_peminjaman = p.id_peminjaman
                WHERE p.id_anggota = ?
                AND p.status = 'Dipinjam'
            `;

            db.query(sqlAktif, [id_anggota], (err, aktif) => {
                if (err) {
                    return batalkan(500, 'Gagal memeriksa peminjaman aktif');
                }

                const totalAktif = Number(aktif[0].total);

                if (totalAktif + totalBuku > 2) {
                    return batalkan(
                        400,
                        'Anggota sudah mencapai batas maksimal 2 buku'
                    );
                }

                // Mengunci dan memeriksa stok semua buku
                const daftarId = bukuUnik.map(buku => buku.id_buku);

                const sqlStok = `
                    SELECT id_buku, stok
                    FROM buku
                    WHERE id_buku IN (?)
                    FOR UPDATE
                `;

                db.query(sqlStok, [daftarId], (err, hasilBuku) => {
                    if (err) {
                        return batalkan(500, 'Gagal memeriksa stok buku');
                    }

                    if (hasilBuku.length !== bukuUnik.length) {
                        return batalkan(404, 'Ada buku yang tidak ditemukan');
                    }

                    for (const buku of bukuUnik) {
                        const dataBuku = hasilBuku.find(
                            item => item.id_buku === buku.id_buku
                        );

                        if (Number(dataBuku.stok) < buku.jumlah) {
                            return batalkan(
                                400,
                                'Stok salah satu buku tidak mencukupi'
                            );
                        }
                    }

                    // Membuat kode peminjaman
                    const kodePeminjaman = 'PJM' + Date.now();

                    // Menyimpan data peminjaman offline
                    const sqlPeminjaman = `
                        INSERT INTO peminjaman (
                            id_anggota,
                            kode_peminjaman,
                            metode_peminjaman,
                            tanggal_pengajuan,
                            tanggal_pinjam,
                            tanggal_jatuh_tempo,
                            status,
                            catatan_admin
                        )
                        VALUES (
                            ?, ?, 'Offline',
                            CURDATE(),
                            CURDATE(),
                            DATE_ADD(CURDATE(), INTERVAL 14 DAY),
                            'Dipinjam',
                            ?
                        )
                    `;

                    db.query(
                        sqlPeminjaman,
                        [
                            id_anggota,
                            kodePeminjaman,
                            catatan_admin || null
                        ],
                        (err, hasilPinjam) => {
                            if (err) {
                                return batalkan(500, 'Gagal menyimpan peminjaman');
                            }

                            const idPeminjaman = hasilPinjam.insertId;

                            // Menyimpan detail dan mengurangi stok
                            const prosesBuku = (index) => {
                                if (index >= bukuUnik.length) {
                                    return db.commit((err) => {
                                        if (err) {
                                            return batalkan(
                                                500,
                                                'Gagal menyimpan transaksi'
                                            );
                                        }

                                        res.status(201).json({
                                            pesan: 'Peminjaman offline berhasil dicatat',
                                            id_peminjaman: idPeminjaman,
                                            kode_peminjaman: kodePeminjaman,
                                            metode_peminjaman: 'Offline',
                                            status: 'Dipinjam',
                                            total_buku: totalBuku,
                                            masa_peminjaman: '14 hari'
                                        });
                                    });
                                }

                                const buku = bukuUnik[index];

                                const sqlDetail = `
                                    INSERT INTO detail_peminjaman (
                                        id_peminjaman,
                                        id_buku,
                                        jumlah
                                    )
                                    VALUES (?, ?, ?)
                                `;

                                db.query(
                                    sqlDetail,
                                    [
                                        idPeminjaman,
                                        buku.id_buku,
                                        buku.jumlah
                                    ],
                                    (err) => {
                                        if (err) {
                                            return batalkan(
                                                500,
                                                'Gagal menyimpan detail peminjaman'
                                            );
                                        }

                                        const sqlKurangi = `
                                            UPDATE buku
                                            SET stok = stok - ?
                                            WHERE id_buku = ?
                                            AND stok >= ?
                                        `;

                                        db.query(
                                            sqlKurangi,
                                            [
                                                buku.jumlah,
                                                buku.id_buku,
                                                buku.jumlah
                                            ],
                                            (err, hasil) => {
                                                if (err) {
                                                    return batalkan(
                                                        500,
                                                        'Gagal mengurangi stok'
                                                    );
                                                }

                                                if (hasil.affectedRows === 0) {
                                                    return batalkan(
                                                        400,
                                                        'Stok buku tidak mencukupi'
                                                    );
                                                }

                                                prosesBuku(index + 1);
                                            }
                                        );
                                    }
                                );
                            };

                            prosesBuku(0);
                        }
                    );
                });
            });
        });
    });
};


// 9. Melihat daftar peminjaman yang terlambat (Admin)
const getPeminjamanTerlambat = (req, res) => {
    const sql = `
        SELECT
            p.id_peminjaman,
            p.kode_peminjaman,
            p.metode_peminjaman,
            p.tanggal_pinjam,
            p.tanggal_jatuh_tempo,
            p.status,
            a.nama,
            DATEDIFF(CURDATE(), p.tanggal_jatuh_tempo) AS jumlah_hari_terlambat
        FROM peminjaman p
        JOIN anggota a
            ON p.id_anggota = a.id_anggota
        WHERE p.status = 'Dipinjam'
        AND p.tanggal_jatuh_tempo < CURDATE()
        ORDER BY p.tanggal_jatuh_tempo ASC
    `;

    db.query(sql, (err, hasil) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal mengambil data peminjaman terlambat'
            });
        }

        res.json({
            jumlah_peminjaman_terlambat: hasil.length,
            data: hasil
        });
    });
};

module.exports = {
    ajukanPeminjaman,
    cekPeminjaman,
    getSemuaPeminjaman,
    getPeminjamanMenunggu,
    setujuiPeminjaman,
    tolakPeminjaman,
    kembalikanPeminjaman,
    tambahPeminjamanOffline,
    getPeminjamanTerlambat,
};