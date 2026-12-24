import { getOpportunities, getCompanies, getContacts } from "@/services/crm";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { PipelineBoard } from "./pipeline-board";
import { NewOpportunityDialog } from "./new-opportunity-dialog";

const STAGES = [
  "identified",
  "qualified",
  "proposal",
  "negotiation",
  "won",
  "lost",
] as const;

export default async function PipelinePage() {
  const session = await getSession();
  if (!session.isLoggedIn) redirect("/login");

  const [allOpps, companyList, contactList] = await Promise.all([
    getOpportunities({ include: ["company"], order: ["createdAt ASC"] }),
    getCompanies({ fields: { id: true, name: true }, order: ["name ASC"] }),
    getContacts({
      fields: { id: true, firstName: true, lastName: true },
      order: ["lastName ASC"],
    }),
  ]);

  const rows = allOpps.map((o) => ({
    id: o.id,
    name: o.name,
    stage: o.stage,
    value: o.value,
    companyName: o.company?.name ?? null,
  }));

  const columns = STAGES.map((stage) => ({
    stage,
    items: rows.filter((r) => r.stage === stage),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pipeline"
        description={`${rows.length} opportunities`}
        actions={
          <NewOpportunityDialog
            companies={companyList}
            contacts={contactList}
          />
        }
      />

      <PipelineBoard columns={columns} />
    </div>
  );
}
