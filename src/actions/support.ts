"use server";

import {
  getTickets,
  getTicketById,
  createTicket as apiCreateTicket,
  updateTicket,
  createTicketComment,
  createTicketActivity,
} from "@/services/support";
import { getUserById } from "@/services/users";
import { requireCrmRecords } from "@/services/crm";
import { requireAuth } from "@/lib/auth";
import { getFormId } from "@/lib/formId";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function nextTicketNumber(): Promise<string> {
  const tickets = await getTickets({ order: ["id DESC"], limit: 1 });
  if (tickets.length === 0) return "TK-001";
  const num = parseInt(tickets[0].ticketNumber.replace("TK-", ""), 10);
  return `TK-${String(num + 1).padStart(3, "0")}`;
}

export async function createTicket(formData: FormData) {
  const session = await requireAuth();

  const companyId = getFormId(formData, "companyId");
  const contactId = getFormId(formData, "contactId");
  await requireCrmRecords({ companyId, contactId });
  const ticket = await apiCreateTicket({
    ticketNumber: await nextTicketNumber(),
    subject: formData.get("subject") as string,
    body: formData.get("body") as string,
    contactId,
    companyId,
    createdBy: session.userId,
  });

  await createTicketActivity({
    ticketId: ticket.id,
    actorId: session.userId,
    action: "created",
  });

  revalidatePath("/support/tickets");
  redirect(`/support/tickets/${ticket.id}`);
}

export async function updateTicketStatus(ticketId: number, status: string) {
  const session = await requireAuth();

  const ticket = await getTicketById(ticketId);
  if (!ticket) throw new Error("Ticket not found");

  await updateTicket(ticketId, { status });

  await createTicketActivity({
    ticketId,
    actorId: session.userId,
    action: "status_change",
    oldValue: ticket.status,
    newValue: status,
  });

  revalidatePath(`/support/tickets/${ticketId}`);
  revalidatePath("/support/tickets");
}

export async function assignTicket(ticketId: number, assigneeId: number) {
  const session = await requireAuth();

  const [ticket, user] = await Promise.all([
    getTicketById(ticketId),
    getUserById(assigneeId),
  ]);
  if (!ticket) throw new Error("Ticket not found");
  if (!user) throw new Error("User not found");

  await updateTicket(ticketId, { assignedTo: assigneeId });

  await createTicketActivity({
    ticketId,
    actorId: session.userId,
    action: "assigned",
    newValue: user.name,
  });

  revalidatePath(`/support/tickets/${ticketId}`);
}

export async function addComment(ticketId: number, formData: FormData) {
  const session = await requireAuth();

  if (!(await getTicketById(ticketId))) throw new Error("Ticket not found");

  await createTicketComment({
    ticketId,
    authorId: session.userId,
    body: formData.get("body") as string,
  });

  await createTicketActivity({
    ticketId,
    actorId: session.userId,
    action: "comment_added",
  });

  revalidatePath(`/support/tickets/${ticketId}`);
}
