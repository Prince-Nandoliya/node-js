import transporter, {
  brevoApiKey,
  emailFrom,
  emailProvider,
  isEmailConfigured,
  resendApiKey,
  smtpUser,
} from "../config/sendEmail.js";

const sendViaResend = async ({ to, subject, html }) => {
  const fromAddress = emailFrom || "onboarding@resend.dev";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromAddress.includes("<") ? fromAddress : `TripNest <${fromAddress}>`,
      to: [to],
      subject,
      html,
    }),
    signal: AbortSignal.timeout(15000),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      `Resend API error (${res.status}): ${data.message || data.name || "Unknown error"}`
    );
  }
  return data;
};

const sendViaBrevo = async ({ to, subject, html }) => {
  const senderEmail = emailFrom || smtpUser;
  if (!senderEmail) {
    throw new Error(
      "BREVO_API_KEY requires EMAIL_FROM (or EMAIL_USER/SMTP_USER) set to a verified sender email in Brevo."
    );
  }

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": brevoApiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: "TripNest", email: senderEmail },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
    signal: AbortSignal.timeout(15000),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      `Brevo API error (${res.status}): ${data.message || data.code || "Unknown error"}`
    );
  }
  return data;
};

const sendEmail = async ({ to, subject, html }) => {
  if (!isEmailConfigured) {
    throw new Error(
      "Email service is not configured. Set BREVO_API_KEY or RESEND_API_KEY (for Render Free), or SMTP_USER/SMTP_PASS (EMAIL_USER/EMAIL_PASS)."
    );
  }

  if (!to || !subject || !html) {
    throw new Error("Email recipient, subject, and HTML body are required.");
  }

  try {
    if (emailProvider === "resend") {
      return await sendViaResend({ to, subject, html });
    }

    if (emailProvider === "brevo") {
      return await sendViaBrevo({ to, subject, html });
    }

    const info = await transporter.sendMail({
      from: `"TripNest" <${smtpUser}>`,
      to,
      subject,
      html,
    });

    return info;
  } catch (error) {
    const hint =
      error.code === "ETIMEDOUT" || error.code === "ECONNREFUSED"
        ? " (Outbound SMTP port blocked by host. Use BREVO_API_KEY or RESEND_API_KEY over HTTPS port 443 on Render Free.)"
        : "";
    console.error(
      `sendEmail error [${emailProvider} / ${error.code || error.responseCode || "ERR"}]: ${error.message}${hint}`
    );
    throw error;
  }
};

export default sendEmail;
