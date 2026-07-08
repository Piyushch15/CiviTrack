const express = require('express');
const router = express.Router();
const multer = require('multer');
const { protect, adminOnly } = require('../middleware/auth');
const {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  resendComplaintEmail,
  updateComplaintStatus,
} = require('../controllers/complaintController');

// Multer — local disk storage (swap diskStorage for Cloudinary once keys are added)
const upload = multer({
  storage: multer.diskStorage({
    destination: 'uploads/',
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed.'));
  },
});

router.post('/', protect, upload.single('image'), createComplaint);
router.get('/', protect, getMyComplaints);
router.get('/:id', protect, getComplaintById);
router.post('/:id/resend', protect, resendComplaintEmail);
router.patch('/:id/status', protect, adminOnly, updateComplaintStatus);

module.exports = router;
