import { apiCreate, apiFetchById, apiList, apiUpdate } from "@/lib/apiClient";
import type { Ticket, TicketActivity, TicketComment } from "@/types/support";

export async function getTickets(f?: object) {
  return apiList<Ticket>("/tickets", f);
}

export async function getTicketById(id: number, f?: object) {
  return apiFetchById<Ticket>("/tickets", id, f);
}

export async function createTicket(data: Partial<Ticket>) {
  return apiCreate<Ticket>("/tickets", data);
}

export async function updateTicket(id: number, data: Partial<Ticket>) {
  return apiUpdate("/tickets", id, data);
}

export async function createTicketComment(data: Partial<TicketComment>) {
  return apiCreate<TicketComment>("/ticket-comments", data);
}

export async function getTicketComments(f?: object) {
  return apiList<TicketComment>("/ticket-comments", f);
}

export async function createTicketActivity(data: Partial<TicketActivity>) {
  return apiCreate<TicketActivity>("/ticket-activities", data);
}

export async function getTicketActivities(f?: object) {
  return apiList<TicketActivity>("/ticket-activities", f);
}
