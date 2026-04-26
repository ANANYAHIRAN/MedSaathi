const express = require('express');
const router = express.Router();
const { analyzeSymptoms } = require('../controllers/symptomController');
// const { protect } = require('../middleware/authMiddleware'); // Not protecting this route so non-logged-in users can use it

router.post('/analyze', analyzeSymptoms);

module.exports = router;
