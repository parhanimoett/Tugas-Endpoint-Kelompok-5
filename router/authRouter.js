const express = require('express');
const router = express.Router();

const authController = require('../controller/authController');
const autentikasi = require('../middleware/autentikasi');

// Login Admin
router.post('/login/admin', authController.loginAdmin);

// Login Anggota
router.post('/login/anggota', authController.loginAnggota);

// Logout
router.post('/logout', autentikasi, authController.logout);

// Melihat profil pengguna yang sedang login
router.get('/profil', autentikasi, authController.getProfil);

module.exports = router;