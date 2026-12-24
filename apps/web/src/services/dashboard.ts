import { apiFetch } from "@/lib/apiClient";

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
