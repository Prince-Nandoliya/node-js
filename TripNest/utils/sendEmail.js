import transporter, { isEmailConfigured, smtpUser } from "../config/sendEmail.js";

const sendEmail = async ({ to, subject, html }) => {
  if (!isEmailConfigured) {
    throw new Error(
      "Email service is not configured. Missing SMTP_USER/SMTP_PASS (or EMAIL_USER/EMAIL_PASS)."
    );
  }

  if (!to || !subject || !html) {
    throw new Error("Email recipient, subject, and HTML body are required.");
  }

  try {
    const info = await transporter.sendMail({
      from: `"TripNest" <${smtpUser}>`,
      to,
      subject,
      html,
    });

    return info;
  } catch (error) {
    console.error(
      `sendEmail error [${error.code || error.responseCode || "ERR"}]: ${error.message}`
    );
    throw error;
  }
};

export default sendEmail;
