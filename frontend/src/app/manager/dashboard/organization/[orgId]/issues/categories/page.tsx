import { IssueCategoriesPage } from "@/app/manager/dashboard/issues/categories/page";

export default async function OrganizationIssueCategoriesPage({
  params,
}: PageProps<"/manager/dashboard/organization/[orgId]/issues/categories">) {
  const { orgId } = await params;
  return <IssueCategoriesPage orgId={orgId} />;
}
