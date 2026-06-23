const nodemailer = require('nodemailer');
require('dotenv').config();

// Configure nodemailer transporter
const nodemailerConfig = {
  host: process.env.SMTP_HOST || 'smtp.outlook.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.OUTLOOK_EMAIL,
    pass: process.env.OUTLOOK_PASSWORD,
  },
};

const transporter = nodemailer.createTransport(nodemailerConfig);

// Send verification email
const sendVerificationEmail = async (email, verificationToken) => {
  const verificationUrl = `${process.env.BASE_URL || 'http://localhost:3000'}/auth/verify/${verificationToken}`;

  const emailOptions = {
    from: process.env.OUTLOOK_EMAIL || 'noreply@example.com',
    to: email,
    subject: 'Email Verification',
    html: `
      <h1>Welcome!</h1>
      <p>Please verify your email address by clicking the link below:</p>
      <a href="${verificationUrl}" target="_blank" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block;">
        Verify Email
      </a>
      <p>Or copy and paste this link: ${verificationUrl}</p>
      <p>This link will expire in 24 hours.</p>
    `,
    text: `Please verify your email by visiting: ${verificationUrl}`,
  };

  try {
    await transporter.sendMail(emailOptions);
    console.log('Verification email sent to:', email);
  } catch (error) {
    console.error('Error sending verification email:', error);
    throw error;
  }
};

module.exports = {
  sendVerificationEmail,
};
