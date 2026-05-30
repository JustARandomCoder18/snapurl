const Url = require('../models/Url');

// ── GET /api/stats/overview ───────────────────────────────────────
const getOverview = async (req, res) => {
  try {
    const totalUrls = await Url.countDocuments();
    const activeUrls = await Url.countDocuments({ isActive: true });
    const totalClicksResult = await Url.aggregate([
      { $group: { _id: null, total: { $sum: '$clicks' } } },
    ]);
    const totalClicks = totalClicksResult[0]?.total || 0;

    const topUrls = await Url.find({ isActive: true })
      .select('shortCode originalUrl clicks createdAt')
      .sort({ clicks: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        totalUrls,
        activeUrls,
        inactiveUrls: totalUrls - activeUrls,
        totalClicks,
        topUrls,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /api/stats/:shortCode ─────────────────────────────────────
const getUrlStats = async (req, res) => {
  const { shortCode } = req.params;

  try {
    const url = await Url.findOne({ shortCode });

    if (!url) {
      return res.status(404).json({ success: false, message: 'Short URL not found' });
    }

    // Clicks per day (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentClicks = url.clickData.filter(
      (click) => new Date(click.timestamp) > sevenDaysAgo
    );

    const clicksByDay = recentClicks.reduce((acc, click) => {
      const day = new Date(click.timestamp).toISOString().split('T')[0];
      acc[day] = (acc[day] || 0) + 1;
      return acc;
    }, {});

    // Top referers
    const refererCount = url.clickData.reduce((acc, click) => {
      const ref = click.referer || 'direct';
      acc[ref] = (acc[ref] || 0) + 1;
      return acc;
    }, {});

    res.status(200).json({
      success: true,
      data: {
        shortCode: url.shortCode,
        originalUrl: url.originalUrl,
        totalClicks: url.clicks,
        isActive: url.isActive,
        createdAt: url.createdAt,
        clicksByDay,
        topReferers: Object.entries(refererCount)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([referer, count]) => ({ referer, count })),
        recentClicks: url.clickData.slice(-10).reverse(),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

module.exports = { getOverview, getUrlStats };
