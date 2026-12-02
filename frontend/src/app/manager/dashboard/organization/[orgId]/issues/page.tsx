import Link from "next/link";
import { ArrowRight, ListFilter, Tags } from "lucide-react";

export default async function OrganizationIssuesPage({
  params,
}: PageProps<"/manager/dashboard/organization/[orgId]/issues">) {
  const { orgId } = await params;
  return (
    <main className="min-h-full bg-muted/20 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm text-muted-foreground">Organization workspace</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Issues</h1>
        <section className="mt-6 rounded-xl border bg-card p-6 sm:p-8">
          <div className="flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground"><ListFilter className="size-5" /></div>
          <h2 className="mt-4 text-lg font-semibold">Issue queue</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Issue listing is not available in the current manager dashboard yet. You can manage the categories technicians use when reporting issues.
          </p>
          <Link
            href={`/manager/dashboard/organization/${orgId}/issues/categories`}
            className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <Tags className="size-4" /> Manage categories <ArrowRight className="size-4" />
          </Link>
        </section>
      </div>
    </main>
  );
}
