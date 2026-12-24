"use server";

import {
  createInvoice as apiCreateInvoice,
  createLineItem,
  createPayment as apiCreatePayment,
  getInvoiceById,
  updateInvoice,
} from "@/lib/api";
import { requireAuth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { generateRef } from "@/lib/utils";
import { redirect } from "next/navigation";

export async function createInvoice(formData: FormData) {
  await requireAuth();

  const reference = generateRef("INV");
  const invoice = await apiCreateInvoice({
    reference,
    companyId: formData.get("companyId")
      ? Number(formData.get("companyId"))
      : undefined,
    contactId: formData.get("contactId")
      ? Number(formData.get("contactId"))
      : undefined,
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

  await apiCreatePayment({ invoiceId: id, amount, method, reference });

  const invoice = await getInvoiceById(id, {
    include: ["lineItems", "payments"],
  });

  if (!invoice) throw new Error("Invoice not found");

  const invoiceTotal = (invoice.lineItems ?? []).reduce(
    (s, li) => s + li.quantity * li.unitPrice,
    0
  );
  const totalPaid = (invoice.payments ?? []).reduce(
    (s, p) => s + p.amount,
    0
  );

  const newStatus = totalPaid >= invoiceTotal ? "paid" : "partially_paid";
  await updateInvoice(id, { status: newStatus });

  revalidatePath(`/invoices/${id}`);
  revalidatePath("/invoices");
}
