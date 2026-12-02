import { OrganizationMembers } from "../_components/organization-members";

export default async function OrganizationMembersPage({
  params,
}: PageProps<"/manager/dashboard/organization/[orgId]/members">) {
  const { orgId } = await params;
  return <OrganizationMembers orgId={orgId} />;
}
