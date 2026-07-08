const Complaint = require('../models/Complaint');

// @route GET /api/dashboard — Analytics & heatmap data
const getDashboardStats = async (req, res) => {
  try {
    const totalComplaints = await Complaint.countDocuments();
    const pendingCount = await Complaint.countDocuments({ status: 'PENDING' });
    const sentCount = await Complaint.countDocuments({ status: 'SENT' });
    const resolvedCount = await Complaint.countDocuments({ status: 'RESOLVED' });
    const escalatedCount = await Complaint.countDocuments({ status: 'ESCALATED' });

    // By category
    const categoryBreakdown = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // By status
    const statusBreakdown = await Complaint.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Top areas (by address — simplified: group by first part of address)
    const areaBreakdown = await Complaint.aggregate([
      {
        $group: {
          _id: '$authorityName',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // Complaints over time (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const dailyTrend = await Complaint.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Heatmap data: lat, lng, intensity
    const heatmapData = await Complaint.find(
      { latitude: { $ne: null }, longitude: { $ne: null } },
      { latitude: 1, longitude: 1, category: 1, status: 1 }
    ).limit(500);

    res.json({
      stats: {
        total: totalComplaints,
        pending: pendingCount,
        sent: sentCount,
        resolved: resolvedCount,
        escalated: escalatedCount,
      },
      categoryBreakdown,
      statusBreakdown,
      areaBreakdown,
      dailyTrend,
      heatmapData,
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/dashboard/all-complaints — Admin: all complaints with filters
const getAllComplaints = async (req, res) => {
  try {
    const { status, category, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [complaints, total] = await Promise.all([
      Complaint.find(filter)
        .populate('userId', 'name email')
        .populate('authority', 'name type contactEmail')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Complaint.countDocuments(filter),
    ]);

    res.json({ complaints, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getDashboardStats, getAllComplaints };
