import nodemailer from 'nodemailer';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';
import handlebars from 'handlebars';

// Create reusable transporter object using the default SMTP transport
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT || 587,
  secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USERNAME,
    pass: process.env.SMTP_PASSWORD,
  },
});

// Read and compile email templates
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const loadTemplate = async (templateName, data) => {
  try {
    const templatePath = join(__dirname, '..', 'templates', 'emails', `${templateName}.hbs`);
    const template = await fs.promises.readFile(templatePath, 'utf8');
    const compiledTemplate = handlebars.compile(template);
    return compiledTemplate(data);
  } catch (error) {
    console.error('Error loading email template:', error);
    throw new Error('Failed to load email template');
  }
};

// Send verification email
export const sendVerificationEmail = async (user, token) => {
  try {
    const verificationUrl = `${process.env.CLIENT_URL}/verify-email?token=${token}`;
    
    const html = await loadTemplate('verify-email', {
      name: user.name,
      verificationUrl,
      supportEmail: process.env.SUPPORT_EMAIL || 'support@example.com',
    });

    await transporter.sendMail({
      from: `"${process.env.EMAIL_FROM_NAME || 'NGO App'}" <${process.env.EMAIL_FROM_ADDRESS || 'no-reply@example.com'}>`,
      to: user.email,
      subject: 'Verify Your Email Address',
      html,
    });
  } catch (error) {
    console.error('Error sending verification email:', error);
    throw new Error('Failed to send verification email');
  }
};

// Send password reset email
export const sendPasswordResetEmail = async (user, token) => {
  try {
    const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
    
    const html = await loadTemplate('reset-password', {
      name: user.name,
      resetUrl,
      expiresIn: '10 minutes',
    });

    await transporter.sendMail({
      from: `"${process.env.EMAIL_FROM_NAME || 'NGO App'}" <${process.env.EMAIL_FROM_ADDRESS || 'no-reply@example.com'}>`,
      to: user.email,
      subject: 'Password Reset Request',
      html,
    });
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw new Error('Failed to send password reset email');
  }
};

// Send 2FA code email
export const sendTwoFactorCodeEmail = async (user, code) => {
  try {
    const html = await loadTemplate('two-factor-code', {
      name: user.name,
      code,
      expiresIn: '5 minutes',
    });

    await transporter.sendMail({
      from: `"${process.env.EMAIL_FROM_NAME || 'NGO App'}" <${process.env.EMAIL_FROM_ADDRESS || 'no-reply@example.com'}>`,
      to: user.email,
      subject: 'Your Two-Factor Authentication Code',
      html,
    });
  } catch (error) {
    console.error('Error sending 2FA code email:', error);
    throw new Error('Failed to send 2FA code email');
  }
};

export default transporter;
