const Url = require('../models/Url');
const { generateShortCode, isValidUrl } = require('../utils/helpers');

// ── POST /api/urls/shorten ────────────────────────────────────────
// Create a new short URL
const shortenUrl = async (req, res) => {
  const { originalUrl, customAlias, expiresInDays } = req.body;

  // Validate URL
  if (!originalUrl) {
    return res.status(400).json({ success: false, message: 'Original URL is required' });
  }
  if (!isValidUrl(originalUrl)) {
    return res.status(400).json({ success: false, message: 'Please provide a valid URL (include http:// or https://)' });
  }

  try {
    // Check for custom alias conflict
    if (customAlias) {
      const existing = await Url.findOne({ shortCode: customAlias });
      if (existing) {
        return res.status(409).json({ success: false, message: 'Custom alias already taken. Please choose another.' });
      }
    }

    // Check if original URL was already shortened (return existing)
    const existingUrl = await Url.findOne({ originalUrl, isActive: true });
    if (existingUrl && !customAlias) {
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      return res.status(200).json({
        success: true,
        message: 'URL was already shortened',
        data: {
          originalUrl: existingUrl.originalUrl,
          shortUrl: `${baseUrl}/${existingUrl.shortCode}`,
          shortCode: existingUrl.shortCode,
          clicks: existingUrl.clicks,
          createdAt: existingUrl.createdAt,
        },
      });
    }

    const shortCode = customAlias || generateShortCode();

    const expiresAt = expiresInDays
      ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
      : null;

    const url = await Url.create({
      originalUrl,
      shortCode,
      customAlias: customAlias || null,
      expiresAt,
    });

    const baseUrl = `${req.protocol}://${req.get('host')}`;

    res.status(201).json({
      success: true,
      message: 'Short URL created successfully',
      data: {
        originalUrl: url.originalUrl,
        shortUrl: `${baseUrl}/${url.shortCode}`,
        shortCode: url.shortCode,
        expiresAt: url.expiresAt,
        createdAt: url.createdAt,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /:shortCode ───────────────────────────────────────────────
// Redirect to original URL and track click
const redirectUrl = async (req, res) => {
  const { shortCode } = req.params;

  try {
    const url = await Url.findOne({ shortCode, isActive: true });

    if (!url) {
      return res.status(404).json({ success: false, message: 'Short URL not found or has been deactivated' });
    }

    // Check expiry
    if (url.expiresAt && new Date() > url.expiresAt) {
      await Url.findByIdAndUpdate(url._id, { isActive: false });
      return res.status(410).json({ success: false, message: 'This short URL has expired' });
    }

    // Track click
    await Url.findByIdAndUpdate(url._id, {
      $inc: { clicks: 1 },
      $push: {
        clickData: {
          timestamp: new Date(),
          userAgent: req.get('user-agent') || 'unknown',
          ip: req.ip || req.connection.remoteAddress,
          referer: req.get('referer') || 'direct',
        },
      },
    });

    res.redirect(301, url.originalUrl);
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /api/urls/:shortCode ──────────────────────────────────────
// Get info about a short URL
const getUrlInfo = async (req, res) => {
  const { shortCode } = req.params;

  try {
    const url = await Url.findOne({ shortCode }).select('-clickData');

    if (!url) {
      return res.status(404).json({ success: false, message: 'Short URL not found' });
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;

    res.status(200).json({
      success: true,
      data: {
        originalUrl: url.originalUrl,
        shortUrl: `${baseUrl}/${url.shortCode}`,
        shortCode: url.shortCode,
        clicks: url.clicks,
        isActive: url.isActive,
        expiresAt: url.expiresAt,
        createdAt: url.createdAt,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── DELETE /api/urls/:shortCode ───────────────────────────────────
// Deactivate a short URL
const deleteUrl = async (req, res) => {
  const { shortCode } = req.params;

  try {
    const url = await Url.findOneAndUpdate(
      { shortCode },
      { isActive: false },
      { new: true }
    );

    if (!url) {
      return res.status(404).json({ success: false, message: 'Short URL not found' });
    }

    res.status(200).json({ success: true, message: 'Short URL deactivated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /api/urls ─────────────────────────────────────────────────
// List all URLs with pagination
const getAllUrls = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  try {
    const total = await Url.countDocuments();
    const urls = await Url.find()
      .select('-clickData')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const baseUrl = `${req.protocol}://${req.get('host')}`;

    res.status(200).json({
      success: true,
      data: urls.map((url) => ({
        originalUrl: url.originalUrl,
        shortUrl: `${baseUrl}/${url.shortCode}`,
        shortCode: url.shortCode,
        clicks: url.clicks,
        isActive: url.isActive,
        createdAt: url.createdAt,
      })),
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

module.exports = { shortenUrl, redirectUrl, getUrlInfo, deleteUrl, getAllUrls };
