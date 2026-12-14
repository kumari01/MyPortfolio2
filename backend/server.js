const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create Nodemailer Transporter
const createTransporter = () => {
  // If custom SMTP host/port provided in env, use custom config
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  // Default to predefined service (e.g., Gmail)
  return nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Backend server is running smoothly' });
});

// Contact Form Email Endpoint
app.post('/api/send-email', async (req, res) => {
  const { name, email, message } = req.body;

  // Input validation
  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      error: 'Please fill out all required fields (name, email, and message).'
    });
  }

  // Basic email regex validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      error: 'Please provide a valid email address.'
    });
  }

  // Check if EMAIL_PASS is still the default placeholder
  if (!process.env.EMAIL_PASS || process.env.EMAIL_PASS === 'your_gmail_app_password_here') {
    console.warn('⚠️ EMAIL_PASS is not configured in backend/.env!');
    return res.status(400).json({
      success: false,
      error: 'Gmail App Password is not configured in backend/.env yet. Please open backend/.env and replace "your_gmail_app_password_here" with your 16-character Gmail App Password.'
    });
  }

  try {
    const transporter = createTransporter();

    const receiverEmail = process.env.RECEIVER_EMAIL || process.env.EMAIL_USER || 'kumarigadi01@gmail.com';

    // HTML Email Template
    const htmlTemplate = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0f0f11; color: #e4e4e7; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background-color: #18181b; border: 1px solid #27272a; border-radius: 12px; padding: 30px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
          .header { border-bottom: 2px solid #b7001a; padding-bottom: 15px; margin-bottom: 25px; }
          .header h2 { margin: 0; color: #ffffff; font-size: 24px; }
          .header span { color: #b7001a; }
          .field { margin-bottom: 20px; }
          .label { font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #a1a1aa; margin-bottom: 6px; font-weight: 600; }
          .value { font-size: 16px; color: #f4f4f5; background: #27272a; padding: 12px 16px; border-radius: 8px; word-break: break-word; }
          .message-box { background: #27272a; padding: 16px; border-radius: 8px; border-left: 4px solid #b7001a; white-space: pre-wrap; font-size: 15px; line-height: 1.6; color: #f4f4f5; }
          .footer { margin-top: 30px; pt-15px; border-top: 1px solid #27272a; font-size: 12px; color: #71717a; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>New Portfolio Message<span>.</span></h2>
          </div>
          <div class="field">
            <div class="label">Sender Name</div>
            <div class="value">${name}</div>
          </div>
          <div class="field">
            <div class="label">Sender Email</div>
            <div class="value"><a href="mailto:${email}" style="color: #ef4444; text-decoration: none;">${email}</a></div>
          </div>
          <div class="field">
            <div class="label">Message Content</div>
            <div class="message-box">${message}</div>
          </div>
          <div class="footer">
            Sent automatically from your Portfolio Contact Form.
          </div>
        </div>
      </body>
      </html>
    `;

    // Mail options
    const mailOptions = {
      from: `"${name} (Portfolio Contact)" <${process.env.EMAIL_USER}>`,
      replyTo: email,
      to: receiverEmail,
      subject: `📬 Portfolio Contact Form: Message from ${name}`,
      text: `You received a new message from your portfolio contact form:\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: htmlTemplate
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', info.messageId);

    return res.status(200).json({
      success: true,
      message: 'Your message has been sent successfully!'
    });
  } catch (error) {
    console.error('❌ Error sending email via Nodemailer:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to send message. Please ensure email credentials are configured in backend/.env',
      details: error.message
    });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Portfolio backend server running on http://localhost:${PORT}`);
});
