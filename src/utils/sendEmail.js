// Email Sending Utility
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

const sendEmail = async (to, subject, htmlContent) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject,
      html: htmlContent,
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`Email sent: ${result.response}`);
    return result;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

const sendPasswordResetEmail = async (email, resetToken) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;
  const htmlContent = `
    <h2>Password Reset Request</h2>
    <p>You requested a password reset. Click the link below to reset your password.</p>
    <p>This link expires in 1 hour.</p>
    <a href="${resetUrl}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a>
    <p>If you didn't request this, please ignore this email.</p>
  `;

  return sendEmail(email, 'Password Reset Request', htmlContent);
};

const sendVerificationEmail = async (email, verificationCode) => {
  const htmlContent = `
    <h2>Email Verification</h2>
    <p>Use this code to verify your email:</p>
    <h1 style="color: #007bff; font-size: 32px; letter-spacing: 5px;">${verificationCode}</h1>
    <p>This code expires in 10 minutes.</p>
    <p>If you didn't request this, please ignore this email.</p>
  `;

  return sendEmail(email, 'Email Verification Code', htmlContent);
};

const sendEventInvitation = async (email, eventDetails) => {
  const htmlContent = `
    <h2>You're invited to: ${eventDetails.eventName}</h2>
    <p><strong>Date:</strong> ${eventDetails.date}</p>
    <p><strong>Time:</strong> ${eventDetails.time}</p>
    <p><strong>Location:</strong> ${eventDetails.location}</p>
    <p><strong>Description:</strong> ${eventDetails.description}</p>
    <br>
    <a href="${process.env.CLIENT_URL}/events/${eventDetails.eventId}" style="background-color: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View Event</a>
  `;

  return sendEmail(email, `You're invited to ${eventDetails.eventName}`, htmlContent);
};

const sendGroupInvitation = async (email, groupDetails) => {
  const htmlContent = `
    <h2>Join the group: ${groupDetails.groupName}</h2>
    <p><strong>Description:</strong> ${groupDetails.description}</p>
    <p><strong>Members:</strong> ${groupDetails.memberCount}</p>
    <br>
    <a href="${process.env.CLIENT_URL}/groups/${groupDetails.groupId}" style="background-color: #17a2b8; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Join Group</a>
  `;

  return sendEmail(email, `Join ${groupDetails.groupName}`, htmlContent);
};

module.exports = {
  sendEmail,
  sendPasswordResetEmail,
  sendVerificationEmail,
  sendEventInvitation,
  sendGroupInvitation,
};
