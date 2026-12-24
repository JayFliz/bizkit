import { Resend } from "resend";
import { config } from "@/lib/config";
import type { Block } from "@/types/marketing";

function escapeHtml(text: string = ""): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderBlock(block: Block): string {
  const content = escapeHtml(block.content);
  switch (block.type) {
    case "heading":
      return `<h2 style="margin:0 0 16px;font-size:24px;color:#111">${content}</h2>`;
    case "text":
      return `<p style="margin:0 0 16px;font-size:16px;line-height:1.5;color:#333">${content}</p>`;
    case "button":
      return `<p style="margin:0 0 16px"><a href="${escapeHtml(block.url ?? "#")}" style="display:inline-block;padding:12px 24px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:6px;font-size:16px">${content}</a></p>`;
    case "image":
      return `<img src="${escapeHtml(block.url)}" alt="${escapeHtml(block.alt)}" style="max-width:100%;margin:0 0 16px;border-radius:6px" />`;
    case "divider":
      return `<hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0" />`;
    default:
      return `<p>${content}</p>`;
  }
}

export function renderTemplate(blocks: Block[]): string {
  return `<div style="max-width:600px;margin:0 auto;font-family:sans-serif;padding:24px">${blocks.map(renderBlock).join("")}</div>`;
}

export type Mailer = (
  to: string[],
  subject: string,
  html: string
) => Promise<{ sent: number; rejected: number }>;

/** Throws straight away if email is not configured, before anything is sent. */
export function createMailer(): Mailer {
  if (!config.resendApiKey) {
    throw new Error("Email is not set up: RESEND_API_KEY is missing");
  }
  const resend = new Resend(config.resendApiKey);

  return async (to, subject, html) => {
    let sent = 0;
    let rejected = 0;
    for (const address of to) {
      try {
        // Resend reports most failures in the result rather than by throwing.
        const { error } = await resend.emails.send({
          from: config.resendFrom,
          to: address,
          subject,
          html,
        });
        if (error) rejected++;
        else sent++;
      } catch {
        rejected++;
      }
    }
    return { sent, rejected };
  };
}
