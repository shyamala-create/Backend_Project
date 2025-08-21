const nodemailer = require('nodemailer');
const { EMAIL_USER, EMAIL_PASS } = require('../utils/config');

const SendEmail = async (to, subject, text) => {
  try {
    const transport = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASS, // Use your Gmail App Password here
      },
    });

    const info = await transport.sendMail({
      from: `No Reply <${EMAIL_USER}>`,
      to,
      subject,
      text,
    });

    console.log("Email sent: ", info.response);
  } catch (err) {
    console.error("Error sending email: ", err.message);
    throw new Error("Failed to send reset email");
  }
};

module.exports = SendEmail;
