import { apiCreate, apiDelete, apiFetchById, apiList, apiUpdate } from "@/lib/apiClient";
import type { Campaign, CampaignStats, ContactList, ContactListMember, EmailTemplate } from "@/types/marketing";

export async function getEmailTemplates(f?: object) {
  return apiList<EmailTemplate>("/email-templates", f);
}

export async function getEmailTemplateById(id: number) {
  return apiFetchById<EmailTemplate>("/email-templates", id);
}

export async function createEmailTemplate(data: Partial<EmailTemplate>) {
  return apiCreate<EmailTemplate>("/email-templates", data);
}

export async function updateEmailTemplate(id: number, data: Partial<EmailTemplate>) {
  return apiUpdate("/email-templates", id, data);
}

export async function getContactLists(f?: object) {
  return apiList<ContactList>("/contact-lists", f);
}

export async function getContactListById(id: number, f?: object) {
  return apiFetchById<ContactList>("/contact-lists", id, f);
}

export async function createContactList(data: Partial<ContactList>) {
  return apiCreate<ContactList>("/contact-lists", data);
}

export async function addContactToList(listId: number, contactId: number) {
  return apiCreate<ContactListMember>("/contact-list-members", {
    listId,
    contactId,
  });
}

export async function removeContactFromList(listId: number, contactId: number) {
  const members = await apiList<ContactListMember>("/contact-list-members", {
    where: { listId, contactId },
  });
  for (const m of members) {
    await apiDelete("/contact-list-members", m.id);
  }
}

export async function getCampaigns(f?: object) {
  return apiList<Campaign>("/campaigns", f);
}

export async function getCampaignById(id: number, f?: object) {
  return apiFetchById<Campaign>("/campaigns", id, f);
}

export async function createCampaign(data: Partial<Campaign>) {
  return apiCreate<Campaign>("/campaigns", data);
}

export async function updateCampaign(id: number, data: Partial<Campaign>) {
  return apiUpdate("/campaigns", id, data);
}

export async function getCampaignStats(f?: object) {
  return apiList<CampaignStats>("/campaign-stats", f);
}

export async function createCampaignStats(data: Partial<CampaignStats>) {
  return apiCreate<CampaignStats>("/campaign-stats", data);
}

export async function updateCampaignStats(id: number, data: Partial<CampaignStats>) {
  return apiUpdate("/campaign-stats", id, data);
}
