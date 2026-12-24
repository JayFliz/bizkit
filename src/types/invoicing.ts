import type { Company, Contact } from "@/types/crm";

export type Invoice = {
  id: number;
  reference: string;
  companyId?: number;
  contactId?: number;
  status: string;
  dueDate?: string;
  notes?: string;
  cancelReason?: string;
  createdAt?: string;
  updatedAt?: string;
  company?: Company;
  contact?: Contact;
  lineItems?: InvoiceLineItem[];
  payments?: Payment[];
};

export type InvoiceLineItem = {
  id: number;
  invoiceId: number;
  description: string;
  quantity: number;
  unitPrice: number;
};

export type Payment = {
  id: number;
  invoiceId: number;
  amount: number;
  method?: string;
  reference?: string;
  paidAt?: string;
};
