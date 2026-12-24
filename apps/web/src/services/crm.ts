import { apiCreate, apiFetchById, apiList, apiUpdate } from "@/lib/apiClient";
import type { Activity, Company, Contact, Opportunity } from "@/types/crm";

export async function getCompanies(f?: object) {
  return apiList<Company>("/companies", f);
}

export async function getCompanyById(id: number, f?: object) {
  return apiFetchById<Company>("/companies", id, f);
}

export async function createCompany(data: Partial<Company>) {
  return apiCreate<Company>("/companies", data);
}

export async function getContacts(f?: object) {
  return apiList<Contact>("/contacts", f);
}

export async function getContactById(id: number, f?: object) {
  return apiFetchById<Contact>("/contacts", id, f);
}

export async function createContact(data: Partial<Contact>) {
  return apiCreate<Contact>("/contacts", data);
}

export async function getOpportunities(f?: object) {
  return apiList<Opportunity>("/opportunities", f);
}

export async function createOpportunity(data: Partial<Opportunity>) {
  return apiCreate<Opportunity>("/opportunities", data);
}

export async function updateOpportunity(id: number, data: Partial<Opportunity>) {
  return apiUpdate("/opportunities", id, data);
}

export async function getActivities(f?: object) {
  return apiList<Activity>("/activities", f);
}

export async function createActivity(data: Partial<Activity>) {
  return apiCreate<Activity>("/activities", data);
}

/**
 * The API does not check that linked records exist, so check before saving a
 * reference to one.
 */
export async function requireCrmRecords(ids: {
  companyId?: number;
  contactId?: number;
}): Promise<void> {
  const [company, contact] = await Promise.all([
    ids.companyId === undefined ? null : getCompanyById(ids.companyId),
    ids.contactId === undefined ? null : getContactById(ids.contactId),
  ]);
  if (company === undefined) throw new Error("Company not found");
  if (contact === undefined) throw new Error("Contact not found");
}

const ID_BATCH_SIZE = 100;

/** Fetched in batches because ids travel in the URL, which has a size limit. */
export async function getContactsByIds(ids: number[]): Promise<Contact[]> {
  const contacts: Contact[] = [];
  for (let i = 0; i < ids.length; i += ID_BATCH_SIZE) {
    const batch = ids.slice(i, i + ID_BATCH_SIZE);
    contacts.push(...(await getContacts({ where: { id: { inq: batch } } })));
  }
  return contacts;
}
