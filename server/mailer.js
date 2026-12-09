'use strict';

const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  const smtpUrl = process.env.SMTP_URL;
  if (!smtpUrl) return null;
  transporter = nodemailer.createTransport(smtpUrl);
  return transporter;
}

async function sendVerificationEmail({ to, name, verifyUrl }) {
  const tx = getTransporter();
  const from = process.env.EMAIL_FROM || 'MyRoom <no-reply@myroom.app>';
  if (!tx) {
    if (process.env.NODE_ENV !== 'test') {
      console.log(`[mailer] SMTP_URL not configured. Verification link for ${to}: ${verifyUrl}`);
    }
    return { sent: false, mode: 'console' };
  }
  await tx.sendMail({
    from,
    to,
    subject: 'Verify your MyRoom email ✨',
    text: `Hey ${name},\n\nWelcome to MyRoom! Verify your email here:\n${verifyUrl}\n\n— Chase & the MyRoom team`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:auto;padding:24px;background:#F4F1EC;border-radius:16px">
      <h2 style="color:#1F6EB6;margin:0 0 12px">Welcome to MyRoom 🏠</h2>
      <p>Hey ${escapeHtml(name)},</p>
      <p>Confirm your email address so your room is verified and ready:</p>
      <p style="margin:22px 0"><a href="${escapeHtml(verifyUrl)}" style="background:#1F6EB6;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:700">Verify my email →</a></p>
      <p style="font-size:12px;color:#6B635C">If you didn’t sign up for MyRoom, you can safely ignore this message.</p>
    </div>`,
  });
  return { sent: true, mode: 'smtp' };
}

async function sendPasswordResetEmail({ to, name, resetUrl }) {
  const tx = getTransporter();
  const from = process.env.EMAIL_FROM || 'MyRoom <no-reply@myroom.app>';
  if (!tx) {
    if (process.env.NODE_ENV !== 'test') {
      console.log(`[mailer] SMTP_URL not configured. Password reset link for ${to}: ${resetUrl}`);
    }
    return { sent: false, mode: 'console' };
  }
  await tx.sendMail({
    from,
    to,
    subject: 'Reset your MyRoom password 🔑',
    text: `Hey ${name},\n\nReset your MyRoom password here (expires in 1 hour):\n${resetUrl}\n\nIf you didn’t request this, you can safely ignore it.`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:auto;padding:24px;background:#F4F1EC;border-radius:16px">
      <h2 style="color:#1F6EB6;margin:0 0 12px">Reset your MyRoom password 🔑</h2>
      <p>Hey ${escapeHtml(name)},</p>
      <p>Click below to pick a new password (this link expires in 1 hour):</p>
      <p style="margin:22px 0"><a href="${escapeHtml(resetUrl)}" style="background:#1F6EB6;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:700">Reset password →</a></p>
      <p style="font-size:12px;color:#6B635C">If you didn’t request a password reset, you can ignore this email.</p>
    </div>`,
  });
  return { sent: true, mode: 'smtp' };
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

module.exports = { sendVerificationEmail, sendPasswordResetEmail };
