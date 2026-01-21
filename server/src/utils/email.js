import nodemailer from "nodemailer";

export function getTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    return null; // email optional in dev
  }
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  });
}

export async function sendEmail({ to, subject, html }) {
  const tx = getTransport();
  if (!tx) {
    console.log("[email] skipped (SMTP not configured)", { to, subject });
    return;
  }
  await tx.sendMail({
    from: process.env.SMTP_USER,
    to,
    subject,
    html
  });
}
