"use client";

import { useEffect, useMemo, useState } from "react";
import { Wrench } from "lucide-react";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/axios/client";

type Technician = {
  _id: string;
  name?: string;
  email?: string;
  technicianOf?: Array<string | { _id?: string }>;
};

export function OrganizationTechnicians({ orgId }: { orgId: string }) {
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get<{ data?: Technician[] }>("/api/users", {
        params: { role: "technician", limit: 50 },
      })
      .then(({ data }) => {
        if (!active) return;
        const rows = Array.isArray(data?.data) ? data.data : [];
        setTechnicians(
          rows.filter((person) =>
            person.technicianOf?.some((org) =>
              typeof org === "string" ? org === orgId : org?._id === orgId,
            ),
          ),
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
      ? technicians.filter((person) =>
          `${person.name ?? ""} ${person.email ?? ""}`
            .toLowerCase()
            .includes(query),
        )
      : technicians;
  }, [search, technicians]);

  return (
    <main className="min-h-full bg-muted/20 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Organization team</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Technicians</h1>
            <p className="mt-2 text-sm text-muted-foreground">Technicians assigned to this organization.</p>
          </div>
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search technicians" className="sm:max-w-xs" />
        </div>
        <section className="mt-6 rounded-xl border bg-card">
          {loading ? (
            <p className="p-6 text-sm text-muted-foreground">Loading technicians…</p>
          ) : error ? (
            <p role="alert" className="p-6 text-sm text-destructive">Unable to load technicians.</p>
          ) : filtered.length ? (
            <ul className="divide-y">
              {filtered.map((person) => (
                <li key={person._id} className="flex items-center gap-3 p-4">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground"><Wrench className="size-4" /></span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{person.name || "Unnamed technician"}</p>
                    <p className="truncate text-sm text-muted-foreground">{person.email}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-6 text-sm text-muted-foreground">{search ? "No technicians match your search." : "No technicians are assigned to this organization yet."}</p>
          )}
        </section>
      </div>
    </main>
  );
}
