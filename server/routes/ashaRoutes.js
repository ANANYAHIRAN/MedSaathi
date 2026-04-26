const express = require('express');
const router = express.Router();
const { getPatientsByAsha } = require('../controllers/ashaController');
const { protect, asha } = require('../middleware/authMiddleware');

router.get('/patients/:ashaId', protect, asha, getPatientsByAsha);

module.exports = router;
