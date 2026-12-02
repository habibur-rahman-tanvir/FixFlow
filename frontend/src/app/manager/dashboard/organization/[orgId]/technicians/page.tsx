import { OrganizationTechnicians } from "../_components/organization-technicians";

export default async function OrganizationTechniciansPage({
  params,
}: PageProps<"/manager/dashboard/organization/[orgId]/technicians">) {
  const { orgId } = await params;
  return <OrganizationTechnicians orgId={orgId} />;
}
