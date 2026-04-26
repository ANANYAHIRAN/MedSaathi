const express = require('express');
const router = express.Router();
const { createReferral } = require('../controllers/referralController');
const { protect } = require('../middleware/authMiddleware');

router.post('/create', protect, createReferral);

module.exports = router;
