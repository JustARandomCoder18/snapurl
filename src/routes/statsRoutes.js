const express = require('express');
const router = express.Router();
const { getOverview, getUrlStats } = require('../controllers/statsController');

// Overall stats
router.get('/overview', getOverview);

// Stats for a specific short URL
router.get('/:shortCode', getUrlStats);

module.exports = router;
