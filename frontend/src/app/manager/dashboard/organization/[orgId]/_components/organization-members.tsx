"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/axios/client";
import { Button } from "@/components/ui/button";
import type { User } from "@/types/user/user.dto";
import toast from "react-hot-toast";
import { LoaderCircle, UserPlus, Users, X } from "lucide-react";

type Member = {
  _id: string;
  name?: string;
  email?: string;
  memberOf?: string | { _id?: string } | null;
};

type PendingInvitation = {
  _id: string;
  createdAt: string;
  visitor: Pick<User, "_id" | "name" | "email">;
};

export function OrganizationMembers({ orgId }: { orgId: string }) {
  const [members, setMembers] = useState<Member[]>([]);
  const [visitors, setVisitors] = useState<User[]>([]);
  const [pendingInvitations, setPendingInvitations] = useState<
    PendingInvitation[]
  >([]);
  const [memberSearch, setMemberSearch] = useState("");
  const [visitorSearch, setVisitorSearch] = useState("");
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [loadingVisitors, setLoadingVisitors] = useState(true);
  const [loadingMoreVisitors, setLoadingMoreVisitors] = useState(false);
  const [visitorSkip, setVisitorSkip] = useState(50);
  const [visitorsHaveMore, setVisitorsHaveMore] = useState(false);
  const [loadingInvitations, setLoadingInvitations] = useState(true);
  const [error, setError] = useState(false);
  const [busyVisitorId, setBusyVisitorId] = useState<string | null>(null);
  const [busyRequestId, setBusyRequestId] = useState<string | null>(null);

  const loadPendingInvitations = useCallback(async () => {
    const response = await api.get<{ data?: PendingInvitation[] }>(
      `/api/member-requests/organizations/${orgId}/invitations`,
    );
    setPendingInvitations(
      Array.isArray(response.data?.data) ? response.data.data : [],
    );
  }, [orgId]);

  useEffect(() => {
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoadingMembers(true);
    api
      .get<{ data?: Member[] }>("/api/users", {
        params: { role: "member", limit: 50 },
      })
      .then(({ data }) => {
        if (!active) return;
        const rows = Array.isArray(data?.data) ? data.data : [];
        setMembers(
          rows.filter((member) => {
            const organization = member.memberOf;
            return typeof organization === "string"
              ? organization === orgId
              : organization?._id === orgId;
          }),
        );
      })
      .catch(() => active && setError(true))
      .finally(() => active && setLoadingMembers(false));

    setLoadingVisitors(true);
    api
      .get<{ data?: User[]; pagination?: { hasNextPage?: boolean } }>(
        "/api/users",
        {
          params: { role: "visitor", limit: 50, sortBy: "name", order: "asc" },
        },
      )
      .then(({ data }) => {
        if (!active) return;
        const rows = Array.isArray(data?.data) ? data.data : [];
        setVisitors(rows);
        setVisitorSkip(rows.length);
        setVisitorsHaveMore(Boolean(data?.pagination?.hasNextPage));
      })
      .catch(() => active && setError(true))
      .finally(() => active && setLoadingVisitors(false));

    setLoadingInvitations(true);
    loadPendingInvitations()
      .catch(() => active && setError(true))
      .finally(() => active && setLoadingInvitations(false));

    return () => {
      active = false;
    };
  }, [orgId, loadPendingInvitations]);

  const filteredMembers = useMemo(() => {
    const query = memberSearch.trim().toLowerCase();
    return query
      ? members.filter((member) =>
          `${member.name ?? ""} ${member.email ?? ""}`
            .toLowerCase()
            .includes(query),
        )
      : members;
  }, [members, memberSearch]);

  const filteredVisitors = useMemo(() => {
    const query = visitorSearch.trim().toLowerCase();
    return query
      ? visitors.filter((visitor) =>
          `${visitor.name} ${visitor.email}`.toLowerCase().includes(query),
        )
      : visitors;
  }, [visitors, visitorSearch]);

  const pendingVisitorIds = useMemo(
    () =>
      new Set(pendingInvitations.map((invitation) => invitation.visitor._id)),
    [pendingInvitations],
  );

  const loadMoreVisitors = async () => {
    setLoadingMoreVisitors(true);
    try {
      const { data } = await api.get<{
        data?: User[];
        pagination?: { hasNextPage?: boolean };
      }>("/api/users", {
        params: {
          role: "visitor",
          limit: 50,
          skip: visitorSkip,
          search: visitorSearch.trim() || undefined,
          sortBy: "name",
          order: "asc",
        },
      });
      const rows = Array.isArray(data?.data) ? data.data : [];
      setVisitors((current) => [...current, ...rows]);
      setVisitorSkip((current) => current + rows.length);
      setVisitorsHaveMore(Boolean(data?.pagination?.hasNextPage));
    } catch {
      toast.error("Unable to load more visitors.");
    } finally {
      setLoadingMoreVisitors(false);
    }
  };

  const sendInvitation = async (visitor: User) => {
    setBusyVisitorId(visitor._id);
    try {
      await api.post("/api/member-requests/invitations", {
        organizationId: orgId,
        visitorId: visitor._id,
      });
      await loadPendingInvitations();
      toast.success(`Invitation sent to ${visitor.name}.`);
    } catch (requestError) {
      const message = (
        requestError as { response?: { data?: { message?: string } } }
      ).response?.data?.message;
      toast.error(message || "Unable to send member invitation.");
    } finally {
      setBusyVisitorId(null);
    }
  };

  const cancelInvitation = async (invitation: PendingInvitation) => {
    setBusyRequestId(invitation._id);
    try {
      await api.delete(`/api/member-requests/${invitation._id}`);
      setPendingInvitations((current) =>
        current.filter((item) => item._id !== invitation._id),
      );
      toast.success("Invitation cancelled.");
    } catch (requestError) {
      const message = (
        requestError as { response?: { data?: { message?: string } } }
      ).response?.data?.message;
      toast.error(message || "Unable to cancel invitation.");
    } finally {
      setBusyRequestId(null);
    }
  };

  return (
    <main className="min-h-full bg-muted/20 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <header>
          <p className="text-sm text-muted-foreground">Organization team</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Members
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Invite visitors and manage pending member invitations.
          </p>
        </header>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
          >
            Some member information could not be loaded.
          </p>
        )}

        <section className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold">Invite visitors</h2>
              <p className="text-sm text-muted-foreground">
                Choose a visitor from the list to invite them as a member.
              </p>
            </div>
            <Input
              value={visitorSearch}
              onChange={(event) => setVisitorSearch(event.target.value)}
              placeholder="Search visitors"
              className="sm:max-w-xs"
            />
          </div>
          <div className="rounded-xl border bg-card">
            {loadingVisitors ? (
              <p className="p-5 text-sm text-muted-foreground">
                Loading visitors…
              </p>
            ) : filteredVisitors.length ? (
              <ul className="divide-y">
                {filteredVisitors.map((visitor) => {
                  const isPending = pendingVisitorIds.has(visitor._id);
                  const isBusy = busyVisitorId === visitor._id;
                  return (
                    <li
                      key={visitor._id}
                      className="flex items-center gap-3 p-4"
                    >
                      <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <Users className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {visitor.name}
                        </p>
                        <p className="truncate text-sm text-muted-foreground">
                          {visitor.email}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant={isPending ? "outline" : "default"}
                        disabled={isPending || busyVisitorId !== null}
                        onClick={() => void sendInvitation(visitor)}
                      >
                        {isBusy ? (
                          <LoaderCircle className="animate-spin" />
                        ) : (
                          <UserPlus />
                        )}
                        {isPending ? "Pending" : "Send request"}
                      </Button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="p-5 text-sm text-muted-foreground">
                {visitorSearch
                  ? "No visitors match your search."
                  : "No visitors found."}
              </p>
            )}
          </div>
          {visitorsHaveMore && (
            <div className="text-center">
              <Button
                variant="outline"
                disabled={loadingMoreVisitors}
                onClick={() => void loadMoreVisitors()}
              >
                {loadingMoreVisitors ? (
                  <LoaderCircle className="animate-spin" />
                ) : null}
                Load more visitors
              </Button>
            </div>
          )}
        </section>

        <section className="space-y-3">
          <div>
            <h2 className="text-lg font-semibold">Pending invitations</h2>
            <p className="text-sm text-muted-foreground">
              Cancel an invitation while it is still pending.
            </p>
          </div>
          <div className="rounded-xl border bg-card">
            {loadingInvitations ? (
              <p className="p-5 text-sm text-muted-foreground">
                Loading pending invitations…
              </p>
            ) : pendingInvitations.length ? (
              <ul className="divide-y">
                {pendingInvitations.map((invitation) => (
                  <li
                    key={invitation._id}
                    className="flex items-center gap-3 p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {invitation.visitor.name}
                      </p>
                      <p className="truncate text-sm text-muted-foreground">
                        {invitation.visitor.email}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      Sent {new Date(invitation.createdAt).toLocaleDateString()}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyRequestId !== null}
                      onClick={() => void cancelInvitation(invitation)}
                    >
                      {busyRequestId === invitation._id ? (
                        <LoaderCircle className="animate-spin" />
                      ) : (
                        <X />
                      )}
                      Cancel
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="p-5 text-sm text-muted-foreground">
                No pending invitations.
              </p>
            )}
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold">Current members</h2>
              <p className="text-sm text-muted-foreground">
                People associated with this organization.
              </p>
            </div>
            <Input
              value={memberSearch}
              onChange={(event) => setMemberSearch(event.target.value)}
              placeholder="Search members"
              className="sm:max-w-xs"
            />
          </div>
          <div className="rounded-xl border bg-card">
            {loadingMembers ? (
              <p className="p-5 text-sm text-muted-foreground">
                Loading members…
              </p>
            ) : filteredMembers.length ? (
              <ul className="divide-y">
                {filteredMembers.map((member) => (
                  <li key={member._id} className="flex items-center gap-3 p-4">
                    <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <Users className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {member.name || "Unnamed member"}
                      </p>
                      <p className="truncate text-sm text-muted-foreground">
                        {member.email}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="p-5 text-sm text-muted-foreground">
                {memberSearch
                  ? "No members match your search."
                  : "No members are associated with this organization yet."}
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
