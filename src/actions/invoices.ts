"use server";

import {
  createInvoice as apiCreateInvoice,
  createLineItem,
  createPayment as apiCreatePayment,
  getInvoiceById,
  updateInvoice,
} from "@/services/invoicing";
import { requireCrmRecords } from "@/services/crm";
import { requireAuth } from "@/lib/auth";
import { getFormId } from "@/lib/formId";
import { calculateInvoiceTotal } from "@/lib/invoiceTotal";
import { revalidatePath } from "next/cache";
import { generateRef } from "@/lib/utils";
import { redirect } from "next/navigation";

export async function createInvoice(formData: FormData) {
  await requireAuth();

  const companyId = getFormId(formData, "companyId");
  const contactId = getFormId(formData, "contactId");
  await requireCrmRecords({ companyId, contactId });
  const reference = generateRef("INV");
  const invoice = await apiCreateInvoice({
    reference,
    companyId,
    contactId,
    dueDate: (formData.get("dueDate") as string) || undefined,
    notes: (formData.get("notes") as string) || undefined,
    status: "draft",
  });

  const descriptions = formData.getAll("lineDescription") as string[];
  const quantities = formData.getAll("lineQuantity") as string[];
  const prices = formData.getAll("linePrice") as string[];

  for (let i = 0; i < descriptions.length; i++) {
    if (descriptions[i]) {
      await createLineItem({
        invoiceId: invoice.id,
        description: descriptions[i],
        quantity: Number(quantities[i]) || 1,
        unitPrice: Number(prices[i]) || 0,
      });
    }
  }

  revalidatePath("/invoices");
  redirect(`/invoices/${invoice.id}`);
}

const validTransitions: Record<string, string[]> = {
  draft: ["issued", "cancelled"],
  issued: ["partially_paid", "paid", "cancelled"],
  partially_paid: ["paid", "cancelled"],
};

export async function transitionInvoice(id: number, newStatus: string) {
  await requireAuth();

  const invoice = await getInvoiceById(id);
  if (!invoice) throw new Error("Invoice not found");

  const allowed = validTransitions[invoice.status] || [];
  if (!allowed.includes(newStatus)) {
    throw new Error(
      `Cannot transition from ${invoice.status} to ${newStatus}`
    );
  }

  await updateInvoice(id, { status: newStatus });

  revalidatePath(`/invoices/${id}`);
  revalidatePath("/invoices");
}

export async function recordPayment(id: number, formData: FormData) {
  await requireAuth();

  const amount = Number(formData.get("amount"));
  const method = (formData.get("method") as string) || undefined;
  const reference = (formData.get("reference") as string) || undefined;

  if (!(await getInvoiceById(id))) throw new Error("Invoice not found");
  await apiCreatePayment({ invoiceId: id, amount, method, reference });

  const invoice = await getInvoiceById(id, {
    include: ["lineItems", "payments"],
  });

  if (!invoice) throw new Error("Invoice not found");

  const invoiceTotal = calculateInvoiceTotal(invoice.lineItems);
  const totalPaid = (invoice.payments ?? []).reduce(
    (s, p) => s + p.amount,
    0
  );

  const newStatus = totalPaid >= invoiceTotal ? "paid" : "partially_paid";
  await updateInvoice(id, { status: newStatus });

  revalidatePath(`/invoices/${id}`);
  revalidatePath("/invoices");
}
