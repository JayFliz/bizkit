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
} from "@/services/marketing";
import { getContactsByIds, requireCrmRecords } from "@/services/crm";
import { createMailer, renderTemplate } from "@/services/email";
import type { Block } from "@/types/marketing";
import { requireAuth } from "@/lib/auth";
import { getFormId } from "@/lib/formId";
import {
  fromTemplateContent,
  toTemplateContent,
} from "@/lib/templateBlocks";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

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
  const templateId = getFormId(formData, "templateId");
  const listId = getFormId(formData, "listId");
  if (templateId && !(await getEmailTemplateById(templateId))) {
    throw new Error("Template not found");
  }
  if (listId && !(await getContactListById(listId))) {
    throw new Error("Contact list not found");
  }
  const campaign = await apiCreateCampaign({
    name: formData.get("name") as string,
    templateId,
    listId,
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
  if (!(await getContactListById(listId))) {
    throw new Error("Contact list not found");
  }
  await requireCrmRecords({ contactId });
  await apiAddContact(listId, contactId);
  revalidatePath(`/marketing/lists/${listId}`);
}

export async function removeContactFromList(listId: number, contactId: number) {
  await requireAuth();
  await apiRemoveContact(listId, contactId);
  revalidatePath(`/marketing/lists/${listId}`);
}

export async function sendCampaign(campaignId: number) {
  await requireAuth();

  const campaign = await getCampaignById(campaignId);
  if (!campaign) throw new Error("Campaign not found");
  // A failed campaign reached nobody, so it is safe to send again.
  if (!["draft", "failed"].includes(campaign.status)) throw new Error("Campaign already sent");
  if (!campaign.templateId || !campaign.listId) throw new Error("Campaign needs a template and contact list");

  const template = await getEmailTemplateById(campaign.templateId);
  if (!template) throw new Error("Template not found");

  const list = await getContactListById(campaign.listId, {
    include: [{relation: "members"}],
  });
  if (!list) throw new Error("Contact list not found");
  const memberContactIds = (list.members ?? []).map((m) => m.contactId);

  const contacts = await getContactsByIds(memberContactIds);
  const addresses = contacts.flatMap((c) => (c.email ? [c.email] : []));
  if (addresses.length === 0) throw new Error("No contacts with email addresses in this list");

  // Created before the status changes, so a missing key can't strand the campaign.
  const sendMail = createMailer();
  const html = renderTemplate(fromTemplateContent(template.content));

  await apiUpdateCampaign(campaignId, { status: "sending" });
  const { sent, rejected } = await sendMail(addresses, template.subject, html);

  await apiUpdateCampaign(
    campaignId,
    sent > 0
      ? { status: "sent", sentAt: new Date().toISOString() }
      : { status: "failed" }
  );

  const stats = await getCampaignStats({
    where: { campaignId },
  });
  if (stats.length > 0) {
    await updateCampaignStats(stats[0].id, { sent, delivered: sent, bounced: rejected });
  }

  revalidatePath(`/marketing/campaigns/${campaignId}`);
  revalidatePath("/marketing/campaigns");
}
