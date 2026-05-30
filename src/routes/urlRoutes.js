const express = require('express');
const router = express.Router();
const {
  shortenUrl,
  redirectUrl,
  getUrlInfo,
  deleteUrl,
  getAllUrls,
} = require('../controllers/urlController');
const { rateLimiter } = require('../middleware/rateLimiter');

// List all URLs
router.get('/', getAllUrls);

// Shorten a new URL
router.post('/shorten', rateLimiter, shortenUrl);

// Get info about a specific short URL
router.get('/:shortCode', getUrlInfo);

// Deactivate a short URL
router.delete('/:shortCode', deleteUrl);


module.exports = router;
