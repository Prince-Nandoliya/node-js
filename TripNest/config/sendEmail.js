import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// Support both SMTP_USER/SMTP_PASS and EMAIL_USER/EMAIL_PASS (used in local .env)
export const smtpUser = (
  process.env.SMTP_USER ||
  process.env.EMAIL_USER ||
  ""
).trim();

const smtpPass = (
  process.env.SMTP_PASS ||
  process.env.EMAIL_PASS ||
  ""
).replace(/\s+/g, "");

const smtpHost = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
const smtpPort = Number(process.env.SMTP_PORT) || 587;
const smtpSecure =
  process.env.SMTP_SECURE !== undefined
    ? process.env.SMTP_SECURE === "true"
    : smtpPort === 465;

export const isEmailConfigured = Boolean(smtpUser && smtpPass);

const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpSecure,
  auth: isEmailConfigured
    ? {
        user: smtpUser,
        pass: smtpPass,
      }
    : undefined,
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
});

export async function verifyEmailConfig() {
  if (!isEmailConfigured) {
    console.warn(
      "EMAIL WARNING: SMTP credentials missing. Set SMTP_USER/SMTP_PASS (or EMAIL_USER/EMAIL_PASS) in environment variables."
    );
    return false;
  }

  try {
    await transporter.verify();
    console.log(`SMTP ready (${smtpHost}:${smtpPort})`);
    return true;
  } catch (error) {
    console.error(
      `SMTP verify failed (${smtpHost}:${smtpPort}) [${error.code || "ERR"}]: ${error.message}`
    );
    return false;
  }
}

export default transporter;
