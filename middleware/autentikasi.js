
const autentikasi = (req, res, next) => {

    // Memeriksa apakah pengguna sudah login
    if (!req.session.user) {
        return res.status(401).json({
            pesan: 'Silakan login terlebih dahulu'
        });
    }

    // Jika sudah login, lanjut ke proses berikutnya
    next();
};

module.exports = autentikasi;
