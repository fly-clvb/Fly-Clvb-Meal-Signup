import nodemailer, { type Transporter } from "nodemailer";

let cachedTransporter: Transporter | null | undefined;

function getTransporter(): Transporter | null {
  if (cachedTransporter !== undefined) return cachedTransporter;

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    cachedTransporter = null;
    return null;
  }

  cachedTransporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return cachedTransporter;
}

export async function sendEmail({
  to,
  subject,
  text,
}: {
  to: string;
  subject: string;
  text: string;
}) {
  const transporter = getTransporter();
  const from = process.env.FROM_EMAIL || "Meal Sign-Up <no-reply@example.com>";

  if (!transporter) {
    // No SMTP configured: log instead of sending, so the flow still works in dev.
    console.log(
      `\n[email] SMTP not configured — would have sent:\nTo: ${to}\nSubject: ${subject}\n\n${text}\n`
    );
    return;
  }

  await transporter.sendMail({ from, to, subject, text });
}
