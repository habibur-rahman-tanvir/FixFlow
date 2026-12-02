"use client";

import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/axios/client";
import { Users } from "lucide-react";

type Member = {
  _id: string;
  name?: string;
  email?: string;
  memberOf?: string | { _id?: string } | null;
};

export function OrganizationMembers({ orgId }: { orgId: string }) {
  const [members, setMembers] = useState<Member[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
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
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [orgId]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query
      ? members.filter((member) =>
          `${member.name ?? ""} ${member.email ?? ""}`.toLowerCase().includes(query),
        )
      : members;
  }, [members, search]);

  return (
    <main className="min-h-full bg-muted/20 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Organization team</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Members</h1>
            <p className="mt-2 text-sm text-muted-foreground">People associated with this organization.</p>
          </div>
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search members" className="sm:max-w-xs" />
        </div>
        <section className="mt-6 rounded-xl border bg-card">
          {loading ? (
            <p className="p-6 text-sm text-muted-foreground">Loading members…</p>
          ) : error ? (
            <p role="alert" className="p-6 text-sm text-destructive">Unable to load members.</p>
          ) : filtered.length ? (
            <ul className="divide-y">
              {filtered.map((member) => (
                <li key={member._id} className="flex items-center gap-3 p-4">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground"><Users className="size-4" /></span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{member.name || "Unnamed member"}</p>
                    <p className="truncate text-sm text-muted-foreground">{member.email}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-6 text-sm text-muted-foreground">{search ? "No members match your search." : "No members are associated with this organization yet."}</p>
          )}
        </section>
      </div>
    </main>
  );
}
