"use server";

import {
  createContact as apiCreateContact,
  updateContact as apiUpdateContact,
  createCompany as apiCreateCompany,
  createOpportunity as apiCreateOpportunity,
  updateOpportunity,
  createActivity,
} from "@/lib/api";
import { requireAuth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createContact(formData: FormData) {
  await requireAuth();
  await apiCreateContact({
    firstName: formData.get("firstName") as string,
    lastName: formData.get("lastName") as string,
    email: (formData.get("email") as string) || undefined,
    phone: (formData.get("phone") as string) || undefined,
    title: (formData.get("title") as string) || undefined,
    companyId: formData.get("companyId")
      ? Number(formData.get("companyId"))
      : undefined,
  });
  revalidatePath("/crm/contacts");
}

export async function updateContactAction(id: number, formData: FormData) {
  await requireAuth();
  await apiUpdateContact(id, {
    firstName: formData.get("firstName") as string,
    lastName: formData.get("lastName") as string,
    email: (formData.get("email") as string) || undefined,
    phone: (formData.get("phone") as string) || undefined,
    title: (formData.get("title") as string) || undefined,
    companyId: formData.get("companyId")
      ? Number(formData.get("companyId"))
      : undefined,
  });
  revalidatePath(`/crm/contacts/${id}`);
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
  await apiCreateOpportunity({
    name: formData.get("name") as string,
    companyId: formData.get("companyId")
      ? Number(formData.get("companyId"))
      : undefined,
    contactId: formData.get("contactId")
      ? Number(formData.get("contactId"))
      : undefined,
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
  await createActivity({
    contactId: formData.get("contactId")
      ? Number(formData.get("contactId"))
      : undefined,
    companyId: formData.get("companyId")
      ? Number(formData.get("companyId"))
      : undefined,
    userId: session.userId,
    type: formData.get("type") as string,
    subject: formData.get("subject") as string,
    body: (formData.get("body") as string) || undefined,
    date: formData.get("date") as string,
  });
  const contactId = formData.get("contactId");
  if (contactId) revalidatePath(`/crm/contacts/${contactId}`);
  revalidatePath("/");
}
