const express = require('express');
const router = express.Router();
const { getNearbyFacilities } = require('../controllers/facilityController');

router.get('/nearby', getNearbyFacilities);

module.exports = router;
