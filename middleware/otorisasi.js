
const otorisasi = (roleDiizinkan) => {
    return (req, res, next) => {

        // Memeriksa role pengguna
        if (!roleDiizinkan.includes(req.session.user.role)) {
            return res.status(403).json({
                pesan: 'Anda tidak memiliki hak akses'
            });
        }

        // Jika role sesuai, lanjutkan
        next();
    };
};

module.exports = otorisasi;
