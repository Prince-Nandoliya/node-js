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

export const resendApiKey = (process.env.RESEND_API_KEY || "").trim();
export const brevoApiKey = (process.env.BREVO_API_KEY || "").trim();
export const emailFrom = (
  process.env.EMAIL_FROM ||
  smtpUser ||
  ""
).trim();

const smtpHost = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
const smtpPort = Number(process.env.SMTP_PORT) || 587;
const smtpSecure =
  process.env.SMTP_SECURE !== undefined
    ? process.env.SMTP_SECURE === "true"
    : smtpPort === 465;

export const isSmtpConfigured = Boolean(smtpUser && smtpPass);

// Prefer HTTPS email APIs (port 443) because Render Free blocks outbound SMTP ports 25/465/587
export const emailProvider = resendApiKey
  ? "resend"
  : brevoApiKey
  ? "brevo"
  : isSmtpConfigured
  ? "smtp"
  : "none";

export const isEmailConfigured = emailProvider !== "none";

const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpSecure,
  auth: isSmtpConfigured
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
  if (emailProvider === "resend") {
    console.log("Email transport: Resend HTTPS API (port 443)");
    return true;
  }

  if (emailProvider === "brevo") {
    console.log("Email transport: Brevo HTTPS API (port 443)");
    return true;
  }

  if (!isSmtpConfigured) {
    console.warn(
      "EMAIL WARNING: No email provider configured. Set BREVO_API_KEY or RESEND_API_KEY (recommended on Render Free), or SMTP_USER/SMTP_PASS (EMAIL_USER/EMAIL_PASS)."
    );
    return false;
  }

  try {
    await transporter.verify();
    console.log(`SMTP ready (${smtpHost}:${smtpPort})`);
    return true;
  } catch (error) {
    const hint =
      error.code === "ETIMEDOUT" || error.code === "ECONNREFUSED"
        ? " (Render Free blocks outbound SMTP ports 25/465/587. Use BREVO_API_KEY or RESEND_API_KEY over HTTPS port 443, or upgrade to a paid Render plan.)"
        : "";
    console.error(
      `SMTP verify failed (${smtpHost}:${smtpPort}) [${error.code || "ERR"}]: ${error.message}${hint}`
    );
    return false;
  }
}

export default transporter;
