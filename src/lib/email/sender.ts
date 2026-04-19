import nodemailer from "nodemailer";
import { siteConfig } from "@/config/site";

let _transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (_transporter) return _transporter;
  _transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  return _transporter;
}

export interface SendOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  listUnsubscribeUrl?: string;
}

export async function sendEmail(opts: SendOptions) {
  const transporter = getTransporter();
  await transporter.sendMail({
    from: `"${siteConfig.newsletter.fromName}" <${siteConfig.newsletter.fromEmail}>`,
    replyTo: siteConfig.newsletter.replyTo,
    to: opts.to,
    subject: opts.subject,
    html: opts.html,
    text: opts.text,
    headers: opts.listUnsubscribeUrl
      ? { "List-Unsubscribe": `<${opts.listUnsubscribeUrl}>` }
      : undefined,
  });
}

export async function sendBulk(
  recipients: { email: string; token: string }[],
  subject: string,
  buildHtml: (token: string) => string
) {
  const results = await Promise.allSettled(
    recipients.map((r) =>
      sendEmail({
        to: r.email,
        subject,
        html: buildHtml(r.token),
        listUnsubscribeUrl: `${siteConfig.url}/unsubscribe?token=${r.token}`,
      })
    )
  );
  return results;
}
