import { getEmailTemplateById } from "@/services/marketing";
import { getSession } from "@/lib/auth";
import { fromTemplateContent } from "@/lib/templateBlocks";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { TemplateEditor } from "./template-editor";

export default async function TemplateDetailPage(props: PageProps<"/marketing/templates/[id]">) {
  const session = await getSession();
  if (!session.isLoggedIn) redirect("/login");

  const { id } = await props.params;
  const templateId = Number(id);

  const template = await getEmailTemplateById(templateId);
  if (!template) notFound();

  return (
    <div className="space-y-6">
      <Link
        href="/marketing/templates"
        className="inline-flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
      >
        &larr; Back to Templates
      </Link>

      <TemplateEditor
        templateId={templateId}
        initialName={template.name}
        initialSubject={template.subject}
        initialBlocks={fromTemplateContent(template.content)}
      />
    </div>
  );
}
