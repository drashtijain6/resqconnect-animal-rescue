import nodemailer from 'nodemailer';
import path from 'path';
import fs from 'fs';
import handlebars from 'handlebars';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT || 587,
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Load email templates
const loadTemplate = (templateName, data) => {
  const templatePath = path.join(
    __dirname,
    '..',
    'templates',
    'emails',
    `${templateName}.hbs`
  );
  const source = fs.readFileSync(templatePath, 'utf-8');
  const template = handlebars.compile(source);
  return template(data);
};

/**
 * Send an email
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.template - Template name without extension
 * @param {Object} options.context - Template context data
 * @returns {Promise<Object>} Result of sending the email
 */
const sendEmail = async ({ to, subject, template, context = {} }) => {
  try {
    const html = loadTemplate(template, {
      ...context,
      appName: process.env.APP_NAME || 'NGO Platform',
      appUrl: process.env.CLIENT_URL || 'http://localhost:3000',
      year: new Date().getFullYear(),
    });

    const mailOptions = {
      from: `"${process.env.EMAIL_FROM_NAME || 'NGO Platform'}" <${process.env.EMAIL_FROM || process.env.EMAIL_USERNAME}>`,
      to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Failed to send email');
  }
};

/**
 * Send email verification email
 * @param {string} to - Recipient email
 * @param {string} name - Recipient name
 * @param {string} token - Verification token
 * @returns {Promise<Object>} Result of sending the email
 */
const sendVerificationEmail = async (to, name, token) => {
  const verificationUrl = `${process.env.CLIENT_URL}/verify-email?token=${token}`;
  
  return sendEmail({
    to,
    subject: 'Verify Your Email Address',
    template: 'verify-email',
    context: {
      name,
      verificationUrl,
      token,
    },
  });
};

/**
 * Send password reset email
 * @param {string} to - Recipient email
 * @param {string} name - Recipient name
 * @param {string} token - Password reset token
 * @returns {Promise<Object>} Result of sending the email
 */
const sendPasswordResetEmail = async (to, name, token) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
  
  return sendEmail({
    to,
    subject: 'Password Reset Request',
    template: 'reset-password',
    context: {
      name,
      resetUrl,
      token,
    },
  });
};

/**
 * Send two-factor authentication code
 * @param {string} to - Recipient email
 * @param {string} name - Recipient name
 * @param {string} code - 2FA code
 * @returns {Promise<Object>} Result of sending the email
 */
const sendTwoFactorCodeEmail = async (to, name, code) => {
  return sendEmail({
    to,
    subject: 'Your Two-Factor Authentication Code',
    template: 'two-factor-code',
    context: {
      name,
      code,
      expiresIn: '5 minutes',
    },
  });
};

export {
  sendEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendTwoFactorCodeEmail,
};
