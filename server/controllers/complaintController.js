const Complaint = require('../models/Complaint');
const { reverseGeocode } = require('../services/geoService');
const { matchAuthority } = require('../services/authorityMapper');
const { sendComplaintEmail } = require('../services/emailService');

const CATEGORY_LABELS = {
  ROADS: 'Road/Pothole Damage',
  SEWAGE: 'Sewage/Drainage Issue',
  GARBAGE: 'Garbage/Waste Management',
};

// Build a structured complaint message
const buildComplaintMessage = ({ category, description, address, mapsLink, trackingId, name }) => {
  const subject = `Civic Complaint: ${CATEGORY_LABELS[category]} - ${trackingId}`;
  const message = `
Dear Concerned Authority,

I am writing to formally report a civic issue in your jurisdiction.

---

Complaint Tracking ID : ${trackingId}
Reported By           : ${name}
Issue Category        : ${CATEGORY_LABELS[category]}
Location              : ${address}
Google Maps Link      : ${mapsLink || 'N/A'}

Description:
${description}

---

Kindly acknowledge this complaint and take appropriate action at the earliest. As per the Citizen Charter, a response is expected within 48 working hours.

This complaint was automatically generated and submitted via CiviTrack (Smart Civic Reporting Platform).

Regards,
${name}
(via CiviTrack)
  `.trim();

  return { subject, message };
};

// @route POST /api/complaints
const createComplaint = async (req, res) => {
  try {
    const { category, description, latitude, longitude } = req.body;

    if (!category || !description || !latitude || !longitude) {
      return res.status(400).json({ message: 'Category, description, and GPS coordinates are required.' });
    }

    // 1. Reverse geocode GPS → address
    const geoData = await reverseGeocode(parseFloat(latitude), parseFloat(longitude));
    const address = geoData.fullAddress;
    const mapsLink = `https://www.google.com/maps?q=${latitude},${longitude}`;

    // 2. Match authority
    const authority = await matchAuthority(geoData);

    // 3. Image URL — placeholder until Cloudinary is configured
    let imageUrl = '';
    if (req.file && req.file.path) {
      imageUrl = req.file.path; // Will be Cloudinary URL once configured
    }

    // 4. Build tracking ID (done in model pre-save default)
    // 5. Generate complaint message
    const tempId = 'CVT-DRAFT';
    const { subject, message } = buildComplaintMessage({
      category,
      description,
      address,
      mapsLink,
      trackingId: tempId,
      name: req.user.name,
    });

    // 6. Save to DB
    const complaint = await Complaint.create({
      userId: req.user._id,
      category,
      description,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      address,
      mapsLink,
      imageUrl,
      authority: authority ? authority._id : null,
      authorityName: authority ? authority.name : 'Municipal Authority',
      generatedSubject: subject,
      generatedMessage: message,
      status: 'PENDING',
    });

    // Fix complaint message with real tracking ID
    const finalSubject = `Civic Complaint: ${CATEGORY_LABELS[category]} - ${complaint.trackingId}`;
    const finalMessage = message.replace(tempId, complaint.trackingId);
    complaint.generatedSubject = finalSubject;
    complaint.generatedMessage = finalMessage;
    await complaint.save();

    // 7. Attempt email if authority has contact
    let emailResult = { success: false };
    if (authority && authority.contactEmail) {
      emailResult = await sendComplaintEmail({
        to: authority.contactEmail,
        subject: finalSubject,
        message: finalMessage,
        complaintId: complaint.trackingId,
        mapsLink,
        imageUrl,
      });

      if (emailResult.success) {
        complaint.emailSent = true;
        complaint.emailSentAt = new Date();
        complaint.status = 'SENT';
        await complaint.save();
      }
    }

    const populated = await Complaint.findById(complaint._id).populate('authority', 'name contactEmail portalUrl type');

    res.status(201).json({
      complaint: populated,
      emailSent: emailResult.success,
    });
  } catch (err) {
    console.error('Create complaint error:', err);
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/complaints — Get logged-in user's complaints
const getMyComplaints = async (req, res) => {
  try {
    const { status, category } = req.query;
    const filter = { userId: req.user._id };
    if (status) filter.status = status;
    if (category) filter.category = category;

    const complaints = await Complaint.find(filter)
      .populate('authority', 'name contactEmail type')
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/complaints/:id — Single complaint
const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('authority', 'name contactEmail portalUrl type')
      .populate('userId', 'name email');

    if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });

    // Only owner or admin can see it
    if (complaint.userId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied.' });
    }

    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route POST /api/complaints/:id/resend — Re-send email
const resendComplaintEmail = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id).populate('authority');

    if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });
    if (complaint.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    const to = complaint.authority?.contactEmail;
    if (!to) return res.status(400).json({ message: 'No authority contact email found.' });

    const emailResult = await sendComplaintEmail({
      to,
      subject: complaint.generatedSubject,
      message: complaint.generatedMessage,
      complaintId: complaint.trackingId,
      mapsLink: complaint.mapsLink,
      imageUrl: complaint.imageUrl,
    });

    complaint.followUpCount += 1;
    complaint.lastFollowUpAt = new Date();
    if (emailResult.success) {
      complaint.emailSent = true;
      complaint.emailSentAt = new Date();
      complaint.status = 'SENT';
    }
    await complaint.save();

    res.json({ message: 'Follow-up email sent.', emailSent: emailResult.success });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PATCH /api/complaints/:id/status — Admin update status
const updateComplaintStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['SENT', 'PENDING', 'IN_PROGRESS', 'ESCALATED', 'RESOLVED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  resendComplaintEmail,
  updateComplaintStatus,
};
