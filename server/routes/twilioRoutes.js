const express = require('express');
const router = express.Router();
const { handleIncomingCall, processIvr } = require('../controllers/twilioController');

router.post('/incoming-call', handleIncomingCall);
router.post('/process-ivr', processIvr);

module.exports = router;
