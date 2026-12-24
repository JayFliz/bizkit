"use server";

import {
  createEmailTemplate,
  updateEmailTemplate as apiUpdateTemplate,
  createCampaign as apiCreateCampaign,
  createCampaignStats,
  updateCampaign as apiUpdateCampaign,
  updateCampaignStats,
  createContactList as apiCreateList,
  addContactToList as apiAddContact,
  removeContactFromList as apiRemoveContact,
  getCampaignById,
  getCampaignStats,
  getEmailTemplateById,
  getContactListById,
  getContacts,
} from "@/lib/api";
import { requireAuth } from "@/lib/auth";
import {
  type Block,
  fromTemplateContent,
  toTemplateContent,
} from "@/lib/templateBlocks";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Resend } from "resend";

export async function createTemplate(formData: FormData) {
  await requireAuth();
  const template = await createEmailTemplate({
    name: formData.get("name") as string,
    subject: formData.get("subject") as string,
    content: toTemplateContent([
      { type: "heading", content: "Your heading here" },
      { type: "text", content: "Start writing your email..." },
    ]),
  });
  revalidatePath("/marketing/templates");
  redirect(`/marketing/templates/${template.id}`);
}

export async function updateTemplate(
  id: number,
  data: { name?: string; subject?: string; blocks?: Block[] }
) {
  await requireAuth();
  const update: Record<string, unknown> = {};
  if (data.name) update.name = data.name;
  if (data.subject) update.subject = data.subject;
  if (data.blocks) update.content = toTemplateContent(data.blocks);

  await apiUpdateTemplate(id, update);
  revalidatePath(`/marketing/templates/${id}`);
  revalidatePath("/marketing/templates");
}

export async function createCampaign(formData: FormData) {
  await requireAuth();
  const campaign = await apiCreateCampaign({
    name: formData.get("name") as string,
    templateId: formData.get("templateId")
      ? Number(formData.get("templateId"))
      : undefined,
    listId: formData.get("listId")
      ? Number(formData.get("listId"))
      : undefined,
    status: "draft",
  });

  await createCampaignStats({ campaignId: campaign.id });

  revalidatePath("/marketing/campaigns");
  redirect(`/marketing/campaigns/${campaign.id}`);
}

export async function createList(formData: FormData) {
  await requireAuth();
  const list = await apiCreateList({
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || undefined,
  });
  revalidatePath("/marketing/lists");
  redirect(`/marketing/lists/${list.id}`);
}

export async function addContactToList(listId: number, contactId: number) {
  await requireAuth();
  await apiAddContact(listId, contactId);
  revalidatePath(`/marketing/lists/${listId}`);
}

export async function removeContactFromList(listId: number, contactId: number) {
  await requireAuth();
  await apiRemoveContact(listId, contactId);
  revalidatePath(`/marketing/lists/${listId}`);
}

function renderTemplate(blocks: Block[]): string {
  const parts = blocks.map((block) => {
    switch (block.type) {
      case "heading":
        return `<h2 style="margin:0 0 16px;font-size:24px;color:#111">${block.content ?? ""}</h2>`;
      case "text":
        return `<p style="margin:0 0 16px;font-size:16px;line-height:1.5;color:#333">${block.content ?? ""}</p>`;
      case "button":
        return `<p style="margin:0 0 16px"><a href="${block.url ?? "#"}" style="display:inline-block;padding:12px 24px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:6px;font-size:16px">${block.content ?? ""}</a></p>`;
      case "image":
        return `<img src="${block.url ?? ""}" alt="${block.alt ?? ""}" style="max-width:100%;margin:0 0 16px;border-radius:6px" />`;
      case "divider":
        return `<hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0" />`;
      default:
        return `<p>${block.content ?? ""}</p>`;
    }
  });
  return `<div style="max-width:600px;margin:0 auto;font-family:sans-serif;padding:24px">${parts.join("")}</div>`;
}

export async function sendCampaign(campaignId: number) {
  await requireAuth();

  const campaign = await getCampaignById(campaignId);
  if (!campaign) throw new Error("Campaign not found");
  if (campaign.status !== "draft") throw new Error("Campaign already sent");
  if (!campaign.templateId || !campaign.listId) throw new Error("Campaign needs a template and contact list");

  const template = await getEmailTemplateById(campaign.templateId);
  if (!template) throw new Error("Template not found");

  const list = await getContactListById(campaign.listId, {
    include: [{relation: "members"}],
  });
  if (!list) throw new Error("Contact list not found");
  const memberContactIds = (list.members ?? []).map((m) => m.contactId);

  let recipients: { email?: string; firstName: string; lastName: string }[] = [];
  if (memberContactIds.length > 0) {
    const contacts = await getContacts({
      where: { id: { inq: memberContactIds } },
    });
    recipients = contacts.filter((c) => c.email);
  }

  if (recipients.length === 0) throw new Error("No contacts with email addresses in this list");

  await apiUpdateCampaign(campaignId, { status: "sending" });

  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.RESEND_FROM ?? "Bizkit <noreply@bizkit.app>";
  const html = renderTemplate(fromTemplateContent(template.content));

  let sent = 0;
  let bounced = 0;

  for (const recipient of recipients) {
    try {
      await resend.emails.send({
        from,
        to: recipient.email!,
        subject: template.subject,
        html,
      });
      sent++;
    } catch {
      bounced++;
    }
  }

  await apiUpdateCampaign(campaignId, {
    status: "sent",
    sentAt: new Date().toISOString(),
  });

  const stats = await getCampaignStats({
    where: { campaignId },
  });
  if (stats.length > 0) {
    await updateCampaignStats(stats[0].id, { sent, delivered: sent, bounced });
  }

  revalidatePath(`/marketing/campaigns/${campaignId}`);
  revalidatePath("/marketing/campaigns");
}
