const nodemailer = require('nodemailer');
const Alert = require('../models/Alert');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.SMTP_USER) return null;
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transporter;
}

async function sendEmailAlert(alert) {
  const transport = getTransporter();
  const to = process.env.ALERT_EMAIL;
  if (!transport || !to) return false;
  await transport.sendMail({
    from: process.env.SMTP_USER,
    to,
    subject: `[${alert.severity.toUpperCase()}] Traffic Alert: ${alert.alertType}`,
    text: alert.message,
    html: `<p><strong>${alert.alertType}</strong></p><p>${alert.message}</p><p>Intersection: ${alert.intersectionId || 'N/A'}</p>`,
  });
  return true;
}

async function createAlert(data, io) {
  const alert = await Alert.create(data);
  try {
    const emailed = await sendEmailAlert(alert);
    if (emailed) {
      alert.notifiedEmail = true;
      await alert.save();
    }
  } catch (err) {
    console.warn('Email alert failed:', err.message);
  }
  if (io) io.emit('alert:new', alert);
  return alert;
}

module.exports = { createAlert, sendEmailAlert };
