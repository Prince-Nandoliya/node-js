import transporter from "../config/sendEmail.js";

import dotenv from "dotenv";

dotenv.config({ path: "./.env" });

const sendEmail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from: `"TripNest" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });

    return info;
  } catch (error) {
    throw error;
  }
};

export default sendEmail;
