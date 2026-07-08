const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { getDashboardStats, getAllComplaints } = require('../controllers/dashboardController');

router.get('/', protect, getDashboardStats);
router.get('/complaints', protect, adminOnly, getAllComplaints);

module.exports = router;
