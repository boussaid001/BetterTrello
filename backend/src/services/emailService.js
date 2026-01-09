const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error('Email send error:', error.message);
    return false;
  }
};

const sendVerificationEmail = async (email, name, otp) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #0052cc;">Verify Your Email</h2>
      <p>Hi ${name},</p>
      <p>Your verification code is:</p>
      <div style="background: #f4f5f7; padding: 20px; text-align: center; margin: 20px 0;">
        <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #0052cc;">${otp}</span>
      </div>
      <p>This code expires in 10 minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>
      <p>— BetterTrello Team</p>
    </div>
  `;
  return sendEmail(email, 'Verify Your Email - BetterTrello', html);
};

const sendPasswordResetEmail = async (email, name, resetToken, frontendUrl) => {
  const resetLink = `${frontendUrl}/reset-password?token=${resetToken}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #0052cc;">Reset Your Password</h2>
      <p>Hi ${name},</p>
      <p>Click the button below to reset your password:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetLink}" style="background: #0052cc; color: white; padding: 12px 30px; text-decoration: none; border-radius: 4px;">Reset Password</a>
      </div>
      <p>This link expires in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
      <p>— BetterTrello Team</p>
    </div>
  `;
  return sendEmail(email, 'Reset Your Password - BetterTrello', html);
};

const sendWorkspaceInviteEmail = async (email, name, workspaceName, inviterName) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #0052cc;">You've Been Invited!</h2>
      <p>Hi ${name},</p>
      <p><strong>${inviterName}</strong> has invited you to join <strong>${workspaceName}</strong> on BetterTrello.</p>
      <p>Log in to your account to access the workspace.</p>
      <p>— BetterTrello Team</p>
    </div>
  `;
  return sendEmail(email, `You're invited to ${workspaceName} - BetterTrello`, html);
};

module.exports = { sendEmail, sendVerificationEmail, sendPasswordResetEmail, sendWorkspaceInviteEmail };
