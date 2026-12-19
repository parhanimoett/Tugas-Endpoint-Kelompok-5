
const logging = (req, res, next) => {
    console.log('--- REQUEST MASUK ---');
    console.log('Waktu:', new Date().toLocaleString());
    console.log('Method:', req.method);
    console.log('URL:', req.originalUrl);
    console.log('---------------------');

    next();
};

module.exports = logging;
