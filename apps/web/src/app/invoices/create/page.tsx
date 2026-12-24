import { getCompanies, getContacts } from "@/services/crm";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import Link from "next/link";
import { InvoiceForm } from "./invoice-form";

export default async function CreateInvoicePage() {
  const session = await getSession();
  if (!session.isLoggedIn) redirect("/login");

  const [companies, contacts] = await Promise.all([
    getCompanies({
    fields: { id: true, name: true },
    order: ["name ASC"],
  }),
    getContacts({
    fields: { id: true, firstName: true, lastName: true, companyId: true },
    order: ["firstName ASC"],
  }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create Invoice"
        actions={
          <Link
            href="/invoices"
            className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300"
          >
            Cancel
          </Link>
        }
      />
      <InvoiceForm companies={companies} contacts={contacts.map(c => ({...c, companyId: c.companyId ?? null}))} />
    </div>
  );
}
