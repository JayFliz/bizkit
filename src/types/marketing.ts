export type EmailTemplate = {
  id: number;
  name: string;
  subject: string;
  content: unknown;
  createdAt?: string;
  updatedAt?: string;
};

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

export type Block = {
  type: "heading" | "text" | "button" | "image" | "divider";
  content?: string;
  url?: string;
  alt?: string;
};
