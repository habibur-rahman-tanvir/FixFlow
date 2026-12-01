import { ManagerOrganizationDetails } from "../_components/manager-organization-details";

export default async function OrganizationDetailsPage({
  params,
}: PageProps<"/manager/dashboard/organization/[orgId]">) {
  const { orgId } = await params;

  return <ManagerOrganizationDetails orgId={orgId} />;
}
