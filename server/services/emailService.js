const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

/**
 * Send the civic complaint email to the matched authority.
 */
const sendComplaintEmail = async ({ to, subject, message, complaintId, mapsLink, imageUrl }) => {
  // If no SMTP creds, skip silently in dev mode
  if (!process.env.SMTP_USER || process.env.SMTP_USER === 'your_email@gmail.com') {
    console.warn('⚠️  SMTP not configured. Email not sent. Add keys to .env to enable.');
    return { success: false, reason: 'SMTP_NOT_CONFIGURED' };
  }

  try {
    const transporter = createTransporter();

    const htmlBody = `
      <div style="font-family: 'Inter', Arial, sans-serif; max-width: 680px; margin: 0 auto; background: #f4f2fc; padding: 24px; border-radius: 16px;">
        <div style="background: linear-gradient(135deg, #00288e, #1e40af); padding: 32px; border-radius: 12px; margin-bottom: 24px;">
          <h1 style="color: #fff; margin: 0; font-size: 24px; font-family: 'Manrope', sans-serif;">CiviTrack Complaint</h1>
          <p style="color: #dde1ff; margin: 8px 0 0; font-size: 14px;">Tracking ID: <strong>${complaintId}</strong></p>
        </div>

        <div style="background: #fff; padding: 24px; border-radius: 12px; margin-bottom: 16px;">
          <h2 style="color: #1a1b22; font-size: 18px; margin: 0 0 16px; font-family: 'Manrope', sans-serif;">Issue Report</h2>
          <div style="white-space: pre-wrap; color: #444653; font-size: 15px; line-height: 1.6;">${message}</div>
        </div>

        ${mapsLink ? `
        <div style="background: #fff; padding: 16px 24px; border-radius: 12px; margin-bottom: 16px;">
          <a href="${mapsLink}" style="color: #1e40af; font-weight: 600; text-decoration: none;">📍 View on Google Maps</a>
        </div>` : ''}

        ${imageUrl ? `
        <div style="background: #fff; padding: 16px 24px; border-radius: 12px; margin-bottom: 16px;">
          <p style="color: #444653; margin: 0 0 12px; font-size: 14px; font-weight: 600;">Attached Evidence:</p>
          <img src="${imageUrl}" alt="Complaint Image" style="max-width: 100%; border-radius: 8px;" />
        </div>` : ''}

        <div style="padding: 16px; text-align: center; color: #757684; font-size: 12px;">
          <p>This complaint was submitted via <strong>CiviTrack</strong> — Smart Civic Reporting Platform.</p>
          <p>Please acknowledge within 48 hours as per Citizen Charter norms.</p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: process.env.SMTP_FROM || '"CiviTrack" <noreply@civitrack.in>',
      to,
      subject,
      html: htmlBody,
      text: message,
    });

    return { success: true };
  } catch (err) {
    console.error('Email send error:', err.message);
    return { success: false, reason: err.message };
  }
};

module.exports = { sendComplaintEmail };
