import type { User } from "@/types/user";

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
