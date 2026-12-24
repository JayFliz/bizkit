"use server";

import {
  createContact as apiCreateContact,
  createCompany as apiCreateCompany,
  createOpportunity as apiCreateOpportunity,
  updateOpportunity,
  createActivity,
  requireCrmRecords,
} from "@/services/crm";
import { requireAuth } from "@/lib/auth";
import { getFormId } from "@/lib/formId";
import { revalidatePath } from "next/cache";

export async function createContact(formData: FormData) {
  await requireAuth();
  const companyId = getFormId(formData, "companyId");
  await requireCrmRecords({ companyId });
  await apiCreateContact({
    firstName: formData.get("firstName") as string,
    lastName: formData.get("lastName") as string,
    email: (formData.get("email") as string) || undefined,
    phone: (formData.get("phone") as string) || undefined,
    title: (formData.get("title") as string) || undefined,
    companyId,
  });
  revalidatePath("/crm/contacts");
}

export async function createCompany(formData: FormData) {
  await requireAuth();
  await apiCreateCompany({
    name: formData.get("name") as string,
    sector: (formData.get("sector") as string) || undefined,
    city: (formData.get("city") as string) || undefined,
    website: (formData.get("website") as string) || undefined,
    notes: (formData.get("notes") as string) || undefined,
  });
  revalidatePath("/crm/companies");
}

export async function createOpportunity(formData: FormData) {
  const session = await requireAuth();
  const companyId = getFormId(formData, "companyId");
  const contactId = getFormId(formData, "contactId");
  await requireCrmRecords({ companyId, contactId });
  await apiCreateOpportunity({
    name: formData.get("name") as string,
    companyId,
    contactId,
    ownerId: session.userId,
    stage: "identified",
    value: formData.get("value") ? Number(formData.get("value")) : 0,
  });
  revalidatePath("/crm/pipeline");
}

export async function moveOpportunity(id: number, stage: string) {
  await requireAuth();
  await updateOpportunity(id, { stage });
  revalidatePath("/crm/pipeline");
}

export async function logActivity(formData: FormData) {
  const session = await requireAuth();
  const companyId = getFormId(formData, "companyId");
  const contactId = getFormId(formData, "contactId");
  await requireCrmRecords({ companyId, contactId });
  await createActivity({
    contactId,
    companyId,
    userId: session.userId,
    type: formData.get("type") as string,
    subject: formData.get("subject") as string,
    body: (formData.get("body") as string) || undefined,
    date: formData.get("date") as string,
  });
  if (contactId) revalidatePath(`/crm/contacts/${contactId}`);
  revalidatePath("/");
}
