const API_BASE = process.env.LOOPBACK_API_URL || "http://127.0.0.1:3000";

class ApiError extends Error {
  constructor(
    readonly status: number,
    body: string
  ) {
    super(`API ${status}: ${body}`);
    this.name = "ApiError";
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {"Content-Type": "application/json", ...init?.headers},
    cache: "no-store",
  });
  if (!res.ok) {
    const body = await res.text();
    throw new ApiError(res.status, body);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

function filter(f: object): string {
  return `filter=${encodeURIComponent(JSON.stringify(f))}`;
}

/**
 * Case-insensitive "contains" condition. The API turns the pattern into a
 * regular expression without escaping it, so special characters are escaped here.
 */
export function contains(text: string): { ilike: string } {
  return { ilike: `%${text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}%` };
}

/** Fetch one record. Missing records are undefined; any other failure throws. */
async function apiFetchById<T>(
  resource: string,
  id: number,
  f?: object
): Promise<T | undefined> {
  if (!Number.isInteger(id)) return undefined;
  try {
    return await apiFetch<T>(`${resource}/${id}${f ? `?${filter(f)}` : ""}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return undefined;
    throw error;
  }
}

// ── Dashboard ──

export async function getDashboardStats() {
  return apiFetch<{
    contactCount: number;
    companyCount: number;
    pipelineValue: number;
    openTickets: number;
    outstandingInvoices: { count: number; total: number };
    draftCampaigns: number;
  }>("/dashboard/stats");
}

// ── Users ──

export type User = {
  id: number;
  email: string;
  name: string;
  role: string;
};

// The API returns password hashes unless told not to; never let them through.
const USER_FIELDS = { id: true, email: true, name: true, role: true };

export async function getUsers(f?: object) {
  return apiFetch<User[]>(`/users?${filter({ ...f, fields: USER_FIELDS })}`);
}

export async function getUserById(id: number) {
  return apiFetchById<User>("/users", id, { fields: USER_FIELDS });
}

// ── Companies ──

export type Company = {
  id: number;
  name: string;
  sector?: string;
  city?: string;
  website?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
  contacts?: Contact[];
  opportunities?: Opportunity[];
};

export async function getCompanies(f?: object) {
  return apiFetch<Company[]>(`/companies${f ? `?${filter(f)}` : ""}`);
}

export async function getCompanyById(id: number, f?: object) {
  return apiFetchById<Company>("/companies", id, f);
}

export async function createCompany(data: Partial<Company>) {
  return apiFetch<Company>("/companies", {method: "POST", body: JSON.stringify(data)});
}

// ── Contacts ──

export type Contact = {
  id: number;
  companyId?: number;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  title?: string;
  createdAt?: string;
  updatedAt?: string;
  company?: Company;
  activities?: Activity[];
};

export async function getContacts(f?: object) {
  return apiFetch<Contact[]>(`/contacts${f ? `?${filter(f)}` : ""}`);
}

export async function getContactById(id: number, f?: object) {
  return apiFetchById<Contact>("/contacts", id, f);
}

export async function createContact(data: Partial<Contact>) {
  return apiFetch<Contact>("/contacts", {method: "POST", body: JSON.stringify(data)});
}

export async function updateContact(id: number, data: Partial<Contact>) {
  return apiFetch<void>(`/contacts/${id}`, {method: "PATCH", body: JSON.stringify(data)});
}

// ── Opportunities ──

export type Opportunity = {
  id: number;
  companyId?: number;
  contactId?: number;
  ownerId?: number;
  name: string;
  stage: string;
  value: number;
  createdAt?: string;
  updatedAt?: string;
  company?: Company;
  contact?: Contact;
  owner?: User;
};

export async function getOpportunities(f?: object) {
  return apiFetch<Opportunity[]>(`/opportunities${f ? `?${filter(f)}` : ""}`);
}

export async function createOpportunity(data: Partial<Opportunity>) {
  return apiFetch<Opportunity>("/opportunities", {method: "POST", body: JSON.stringify(data)});
}

export async function updateOpportunity(id: number, data: Partial<Opportunity>) {
  return apiFetch<void>(`/opportunities/${id}`, {method: "PATCH", body: JSON.stringify(data)});
}

// ── Activities ──

export type Activity = {
  id: number;
  contactId?: number;
  companyId?: number;
  userId: number;
  type: string;
  subject: string;
  body?: string;
  date: string;
  createdAt?: string;
  updatedAt?: string;
  user?: User;
  contact?: Contact;
  company?: Company;
};

export async function getActivities(f?: object) {
  return apiFetch<Activity[]>(`/activities${f ? `?${filter(f)}` : ""}`);
}

export async function createActivity(data: Partial<Activity>) {
  return apiFetch<Activity>("/activities", {method: "POST", body: JSON.stringify(data)});
}

// ── Email Templates ──

export type EmailTemplate = {
  id: number;
  name: string;
  subject: string;
  content: unknown;
  createdAt?: string;
  updatedAt?: string;
};

export async function getEmailTemplates(f?: object) {
  return apiFetch<EmailTemplate[]>(`/email-templates${f ? `?${filter(f)}` : ""}`);
}

export async function getEmailTemplateById(id: number) {
  return apiFetchById<EmailTemplate>("/email-templates", id);
}

export async function createEmailTemplate(data: Partial<EmailTemplate>) {
  return apiFetch<EmailTemplate>("/email-templates", {method: "POST", body: JSON.stringify(data)});
}

export async function updateEmailTemplate(id: number, data: Partial<EmailTemplate>) {
  return apiFetch<void>(`/email-templates/${id}`, {method: "PATCH", body: JSON.stringify(data)});
}

// ── Contact Lists ──

export type ContactList = {
  id: number;
  name: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
  members?: ContactListMember[];
};

export type ContactListMember = {
  id: number;
  listId: number;
  contactId: number;
};

export async function getContactLists(f?: object) {
  return apiFetch<ContactList[]>(`/contact-lists${f ? `?${filter(f)}` : ""}`);
}

export async function getContactListById(id: number, f?: object) {
  return apiFetchById<ContactList>("/contact-lists", id, f);
}

export async function createContactList(data: Partial<ContactList>) {
  return apiFetch<ContactList>("/contact-lists", {method: "POST", body: JSON.stringify(data)});
}

export async function addContactToList(listId: number, contactId: number) {
  return apiFetch<ContactListMember>("/contact-list-members", {
    method: "POST",
    body: JSON.stringify({listId, contactId}),
  });
}

export async function removeContactFromList(listId: number, contactId: number) {
  const members = await apiFetch<ContactListMember[]>(
    `/contact-list-members?${filter({where: {listId, contactId}})}`
  );
  for (const m of members) {
    await apiFetch<void>(`/contact-list-members/${m.id}`, {method: "DELETE"});
  }
}

// ── Campaigns ──

export type Campaign = {
  id: number;
  templateId?: number;
  listId?: number;
  name: string;
  status: string;
  scheduledAt?: string;
  sentAt?: string;
  createdAt?: string;
  updatedAt?: string;
  template?: EmailTemplate;
  list?: ContactList;
  stats?: CampaignStats;
};

export type CampaignStats = {
  id: number;
  campaignId: number;
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  bounced: number;
};

export async function getCampaigns(f?: object) {
  return apiFetch<Campaign[]>(`/campaigns${f ? `?${filter(f)}` : ""}`);
}

export async function getCampaignById(id: number, f?: object) {
  return apiFetchById<Campaign>("/campaigns", id, f);
}

export async function createCampaign(data: Partial<Campaign>) {
  return apiFetch<Campaign>("/campaigns", {method: "POST", body: JSON.stringify(data)});
}

export async function updateCampaign(id: number, data: Partial<Campaign>) {
  return apiFetch<void>(`/campaigns/${id}`, {method: "PATCH", body: JSON.stringify(data)});
}

export async function getCampaignStats(f?: object) {
  const results = await apiFetch<CampaignStats[]>(
    `/campaign-stats${f ? `?${filter(f)}` : ""}`
  );
  return results;
}

export async function createCampaignStats(data: Partial<CampaignStats>) {
  return apiFetch<CampaignStats>("/campaign-stats", {method: "POST", body: JSON.stringify(data)});
}

export async function updateCampaignStats(id: number, data: Partial<CampaignStats>) {
  return apiFetch<void>(`/campaign-stats/${id}`, {method: "PATCH", body: JSON.stringify(data)});
}

// ── Invoices ──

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

export async function getInvoices(f?: object) {
  return apiFetch<Invoice[]>(`/invoices${f ? `?${filter(f)}` : ""}`);
}

export async function getInvoiceById(id: number, f?: object) {
  return apiFetchById<Invoice>("/invoices", id, f);
}

export async function createInvoice(data: Partial<Invoice>) {
  return apiFetch<Invoice>("/invoices", {method: "POST", body: JSON.stringify(data)});
}

export async function updateInvoice(id: number, data: Partial<Invoice>) {
  return apiFetch<void>(`/invoices/${id}`, {method: "PATCH", body: JSON.stringify(data)});
}

export async function createLineItem(data: Partial<InvoiceLineItem>) {
  return apiFetch<InvoiceLineItem>("/invoice-line-items", {method: "POST", body: JSON.stringify(data)});
}

export async function createPayment(data: Partial<Payment>) {
  return apiFetch<Payment>("/payments", {method: "POST", body: JSON.stringify(data)});
}

export async function getPayments(f?: object) {
  return apiFetch<Payment[]>(`/payments${f ? `?${filter(f)}` : ""}`);
}

// ── Tickets ──

export type Ticket = {
  id: number;
  ticketNumber: string;
  subject: string;
  body: string;
  status: string;
  contactId?: number;
  companyId?: number;
  assignedTo?: number;
  createdBy: number;
  createdAt?: string;
  updatedAt?: string;
  contact?: Contact;
  company?: Company;
  assignee?: User;
  creator?: User;
  comments?: TicketComment[];
  activityLog?: TicketActivity[];
};

export type TicketComment = {
  id: number;
  ticketId: number;
  authorId: number;
  body: string;
  createdAt?: string;
  updatedAt?: string;
};

export type TicketActivity = {
  id: number;
  ticketId: number;
  actorId: number;
  action: string;
  oldValue?: string;
  newValue?: string;
  createdAt?: string;
  updatedAt?: string;
};

export async function getTickets(f?: object) {
  return apiFetch<Ticket[]>(`/tickets${f ? `?${filter(f)}` : ""}`);
}

export async function getTicketById(id: number, f?: object) {
  return apiFetchById<Ticket>("/tickets", id, f);
}

export async function createTicket(data: Partial<Ticket>) {
  return apiFetch<Ticket>("/tickets", {method: "POST", body: JSON.stringify(data)});
}

export async function updateTicket(id: number, data: Partial<Ticket>) {
  return apiFetch<void>(`/tickets/${id}`, {method: "PATCH", body: JSON.stringify(data)});
}

export async function createTicketComment(data: Partial<TicketComment>) {
  return apiFetch<TicketComment>("/ticket-comments", {method: "POST", body: JSON.stringify(data)});
}

export async function getTicketComments(f?: object) {
  return apiFetch<TicketComment[]>(`/ticket-comments${f ? `?${filter(f)}` : ""}`);
}

export async function createTicketActivity(data: Partial<TicketActivity>) {
  return apiFetch<TicketActivity>("/ticket-activities", {method: "POST", body: JSON.stringify(data)});
}

export async function getTicketActivities(f?: object) {
  return apiFetch<TicketActivity[]>(`/ticket-activities${f ? `?${filter(f)}` : ""}`);
}
