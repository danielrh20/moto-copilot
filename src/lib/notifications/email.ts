import { Resend } from "resend";

const ACCENT = "#C1EB1D";
const BG = "#0A0A0A";
const CARD = "#151515";
const TEXT = "#F5F5F5";
const MUTED = "#929894";

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("Missing RESEND_API_KEY");
  return new Resend(key);
}

function fromAddress(): string {
  return process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev";
}

export interface EmailItem {
  readonly label: string;
  readonly detail: string;
  readonly tone: "danger" | "warn" | "info";
}

function toneColor(tone: EmailItem["tone"]): string {
  if (tone === "danger") return "#EF4444";
  if (tone === "warn") return "#F59E0B";
  return ACCENT;
}

export function renderNotificationEmail(params: {
  readonly title: string;
  readonly intro: string;
  readonly items: readonly EmailItem[];
  readonly ctaLabel: string;
  readonly ctaUrl: string;
  readonly footer: string;
}): string {
  const itemsHtml = params.items
    .map((item) => {
      const color = toneColor(item.tone);
      return `<tr><td style="padding:12px 16px;border-bottom:1px solid rgba(255,255,255,0.08);">
        <div style="font-size:14px;font-weight:700;color:${TEXT};">${escapeHtml(item.label)}</div>
        <div style="margin-top:4px;font-size:13px;color:${color};font-weight:600;">${escapeHtml(item.detail)}</div>
      </td></tr>`;
    })
    .join("");

  return `<!doctype html><html><head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet" />
</head>
<body style="margin:0;padding:0;background:${BG};color:${TEXT};font-family:'Space Grotesk','Trebuchet MS','Segoe UI','Helvetica Neue',sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BG};padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${CARD};border:1px solid rgba(255,255,255,0.08);border-radius:20px;overflow:hidden;">
        <tr><td style="padding:28px 24px 8px 24px;">
          <div style="font-size:12px;letter-spacing:0.18em;text-transform:uppercase;color:${ACCENT};font-weight:700;">Moto Copilot</div>
          <h1 style="margin:12px 0 0 0;font-size:28px;line-height:1.2;color:${TEXT};font-family:'Space Grotesk','Trebuchet MS','Segoe UI',sans-serif;">${escapeHtml(params.title)}</h1>
          <p style="margin:12px 0 0 0;font-size:15px;line-height:1.6;color:${MUTED};">${escapeHtml(params.intro)}</p>
        </td></tr>
        ${itemsHtml ? `<tr><td style="padding:20px 24px 0 24px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:14px;overflow:hidden;">${itemsHtml}</table></td></tr>` : ""}
        <tr><td style="padding:24px;">
          <a href="${escapeAttr(params.ctaUrl)}" style="display:inline-block;background:${ACCENT};color:#101300;text-decoration:none;font-weight:700;font-size:14px;padding:14px 22px;border-radius:999px;font-family:'Space Grotesk','Trebuchet MS','Segoe UI',sans-serif;">${escapeHtml(params.ctaLabel)}</a>
        </td></tr>
        <tr><td style="padding:0 24px 24px 24px;font-size:12px;line-height:1.6;color:${MUTED};">${escapeHtml(params.footer)}</td></tr>
      </table>
    </td></tr>
  </table></body></html>`;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttr(value: string): string {
  return escapeHtml(value);
}

export async function sendEmail(params: {
  readonly to: string;
  readonly subject: string;
  readonly html: string;
}): Promise<void> {
  const resend = getResend();
  const { error } = await resend.emails.send({
    from: fromAddress(),
    to: params.to,
    subject: params.subject,
    html: params.html,
  });
  if (error) throw new Error(error.message);
}
