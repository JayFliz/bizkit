import { apiCreate, apiFetchById, apiList, apiUpdate } from "@/lib/apiClient";
import type { Invoice, InvoiceLineItem, Payment } from "@/types/invoicing";

export async function getInvoices(f?: object) {
  return apiList<Invoice>("/invoices", f);
}

export async function getInvoiceById(id: number, f?: object) {
  return apiFetchById<Invoice>("/invoices", id, f);
}

export async function createInvoice(data: Partial<Invoice>) {
  return apiCreate<Invoice>("/invoices", data);
}

export async function updateInvoice(id: number, data: Partial<Invoice>) {
  return apiUpdate("/invoices", id, data);
}

export async function createLineItem(data: Partial<InvoiceLineItem>) {
  return apiCreate<InvoiceLineItem>("/invoice-line-items", data);
}

export async function createPayment(data: Partial<Payment>) {
  return apiCreate<Payment>("/payments", data);
}
