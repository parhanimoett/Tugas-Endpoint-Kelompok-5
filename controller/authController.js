
const db = require('../config/connection');

// 1. Login Admin
const loginAdmin = (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            pesan: 'Email dan password wajib diisi'
        });
    }

    const sql = `
        SELECT id_admin, nama, email, password
        FROM admin
        WHERE email = ?
    `;

    db.query(sql, [email], (err, hasil) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal melakukan login admin',
                error: err
            });
        }

        if (hasil.length === 0 || hasil[0].password !== password) {
            return res.status(401).json({
                pesan: 'Email atau password admin salah'
            });
        }

        req.session.user = {
            id: hasil[0].id_admin,
            nama: hasil[0].nama,
            email: hasil[0].email,
            role: 'admin'
        };

        res.json({
            pesan: 'Login admin berhasil',
            data: req.session.user
        });
    });
};

// 2. Login Anggota
const loginAnggota = (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            pesan: 'Email dan password wajib diisi'
        });
    }

    const sql = `
        SELECT id_anggota, nama, email, password
        FROM anggota
        WHERE email = ?
    `;

    db.query(sql, [email], (err, hasil) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal melakukan login anggota',
                error: err
            });
        }

        if (hasil.length === 0 || hasil[0].password !== password) {
            return res.status(401).json({
                pesan: 'Email atau password anggota salah'
            });
        }

        req.session.user = {
            id: hasil[0].id_anggota,
            nama: hasil[0].nama,
            email: hasil[0].email,
            role: 'anggota'
        };

        res.json({
            pesan: 'Login anggota berhasil',
            data: req.session.user
        });
    });
};

// 3. Logout
const logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                pesan: 'Gagal logout'
            });
        }

        res.clearCookie('connect.sid');

        res.json({
            pesan: 'Logout berhasil'
        });
    });
};

// 4. Melihat pengguna yang sedang login
const getProfil = (req, res) => {
    res.json({
        pesan: 'Data pengguna yang sedang login',
        data: req.session.user
    });
};

module.exports = {
    loginAdmin,
    loginAnggota,
    logout,
    getProfil
};
