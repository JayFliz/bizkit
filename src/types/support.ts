import type { Company, Contact } from "@/types/crm";
import type { User } from "@/types/user";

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
