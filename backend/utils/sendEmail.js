import nodemailer from "nodemailer";

// Build transport options from env
let transportOptions;
// Allow opting out of strict TLS verification for development/testing
const allowSelfSigned = process.env.SMTP_ALLOW_SELF_SIGNED === 'true';
const tlsOptions = {};
if (allowSelfSigned) {
  tlsOptions.rejectUnauthorized = false;
}
if (process.env.SMTP_HOST) {
  transportOptions = {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    ...(Object.keys(tlsOptions).length ? { tls: tlsOptions } : {}),
  };
} else if (process.env.EMAIL_USER && process.env.EMAIL_APP_PASSWORD) {
  // Default to Gmail using service shortcut when explicit SMTP not provided
  transportOptions = {
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_APP_PASSWORD,
    },
    ...(Object.keys(tlsOptions).length ? { tls: tlsOptions } : {}),
  };
} else {
  // No credentials provided — still create a transporter that will fail verification
  transportOptions = {
    jsonTransport: true,
  };
}

const transporter = nodemailer.createTransport(transportOptions);
// Verify transporter when module loads (non-blocking)
transporter.verify().then(() => {
  console.log('SMTP transporter verified');
}).catch((err) => {
  console.warn('SMTP transporter verification failed:', err && err.message ? err.message : err);
  if (transportOptions.jsonTransport) {
    console.warn('No SMTP credentials configured. Set EMAIL_USER/EMAIL_APP_PASSWORD for Gmail or SMTP_HOST/SMTP_USER/SMTP_PASS for a test SMTP (e.g. Mailtrap).');
  }
});

if (allowSelfSigned) {
  console.warn('WARNING: SMTP_ALLOW_SELF_SIGNED=true — TLS certificate verification is disabled. Do NOT use in production.');
}

export const sendEmail = async ({ to, subject, text, attachments }) => {
  try {
    const info = await transporter.sendMail({
      from: `"ResQ Connect" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      attachments,
    });

    console.log('Email sent:', info && info.messageId ? info.messageId : info);
    return info;
  } catch (err) {
    console.error('sendEmail error:', err && err.message ? err.message : err);
    throw err;
  }
};

export const verifySMTP = async () => {
  return transporter.verify();
};
