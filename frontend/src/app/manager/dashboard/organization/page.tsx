"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  CalendarDays,
  Clock3,
  LoaderCircle,
  MapPin,
  Search,
  Sparkles,
} from "lucide-react";
import { api } from "@/lib/axios/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";

type Organization = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  timezone?: string;
  logo?: { url?: string };
  createdAt?: string;
};

type OrganizationResponse = {
  data?: Organization[];
  pagination?: { total?: number; hasNextPage?: boolean };
};

const PAGE_SIZE = 50;

const formatDate = (value?: string) => {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
};

export default function Organizations() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasError, setHasError] = useState(false);

  const fetchOrganizations = useCallback(async (reset = false, skip = 0) => {
    if (reset) setIsLoading(true);
    else setIsLoadingMore(true);
    setHasError(false);

    try {
      const response = await api.get<OrganizationResponse>(
        "/api/organizations/managed",
        { params: { skip, limit: PAGE_SIZE, sortBy: "name", order: "asc" } },
      );
      const nextOrganizations = Array.isArray(response.data?.data)
        ? response.data.data
        : [];

      setOrganizations((current) =>
        reset ? nextOrganizations : [...current, ...nextOrganizations],
      );
      setTotal(
        Number(response.data?.pagination?.total ?? nextOrganizations.length),
      );
      setHasNextPage(Boolean(response.data?.pagination?.hasNextPage));
    } catch {
      setHasError(true);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchOrganizations(true);
  }, [fetchOrganizations]);

  const visibleOrganizations = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return organizations;
    return organizations.filter((organization) =>
      [organization.name, organization.slug, organization.description]
        .filter(Boolean)
        .some((value) => value!.toLocaleLowerCase().includes(query)),
    );
  }, [organizations, search]);

  return (
    <main className="min-h-full bg-muted/30 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <section className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-slate-950 via-slate-900 to-blue-950 px-6 py-8 text-white shadow-lg sm:px-9 sm:py-10">
          <div className="absolute -right-10 -top-20 -z-10 size-72 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="absolute -bottom-28 right-1/4 -z-10 size-64 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-blue-100">
                <Sparkles className="size-3.5" />
                Manager workspace
              </div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Your organizations
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                A clear view of the teams and facilities you manage, all in one
                place.
              </p>
            </div>
            <div className="flex items-center gap-3 self-start rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm sm:self-auto">
              <div className="flex size-10 items-center justify-center rounded-xl bg-white/10">
                <Building2 className="size-5 text-blue-200" />
              </div>
              <div>
                <p className="text-2xl font-semibold leading-none">{total}</p>
                <p className="mt-1 text-xs text-slate-300">
                  {total === 1 ? "organization" : "organizations"}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">
                Managed by you
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {isLoading
                  ? "Loading your organization list…"
                  : search
                    ? `Showing ${visibleOrganizations.length} matches among ${organizations.length} loaded (${total} total)`
                    : `Showing ${organizations.length} of ${total} organizations`}
              </p>
            </div>
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search loaded organizations"
                aria-label="Search loaded organizations"
                className="h-10 rounded-xl bg-background pl-9"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-56 animate-pulse rounded-2xl border bg-card p-5"
                >
                  <div className="size-12 rounded-2xl bg-muted" />
                  <div className="mt-5 h-5 w-2/3 rounded bg-muted" />
                  <div className="mt-3 h-4 w-full rounded bg-muted" />
                  <div className="mt-2 h-4 w-4/5 rounded bg-muted" />
                </div>
              ))}
            </div>
          ) : hasError && organizations.length === 0 ? (
            <div className="rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                <Building2 className="size-5" />
              </div>
              <h3 className="mt-4 font-semibold">
                We couldn’t load your organizations
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Check your connection and try again.
              </p>
              <Button
                className="mt-5"
                onClick={() => void fetchOrganizations(true)}
              >
                Try again
              </Button>
            </div>
          ) : organizations.length === 0 ? (
            <div className="rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-700 dark:text-blue-300">
                <Building2 className="size-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">
                No organizations assigned yet
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                When you’re assigned as a manager, your organizations will
                appear here.
              </p>
            </div>
          ) : visibleOrganizations.length === 0 ? (
            <div className="rounded-2xl border border-dashed bg-card px-6 py-12 text-center">
              <Search className="mx-auto size-6 text-muted-foreground" />
              <h3 className="mt-3 font-semibold">No matches found</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Try another name or clear your search.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visibleOrganizations.map((organization) => (
                <Link
                  key={organization._id}
                  href={`/manager/dashboard/organization/${organization._id}`}
                  prefetch={false}
                >
                  <article className="group flex min-h-56 flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-950/5">
                    <div className="flex items-start justify-between gap-3">
                      {organization.logo?.url ? (
                        // External organization logos are supplied by the backend.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={organization.logo.url}
                          alt=""
                          className="size-12 rounded-2xl border bg-background object-cover"
                        />
                      ) : (
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-blue-500/15 to-cyan-500/15 text-blue-700 dark:text-blue-300">
                          <Building2 className="size-5" />
                        </div>
                      )}
                      <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        Managing
                      </span>
                    </div>

                    <div className="mt-5 min-w-0 flex-1">
                      <h3
                        className="truncate text-lg font-semibold tracking-tight"
                        title={organization.name}
                      >
                        {organization.name}
                      </h3>
                      <p
                        className="mt-1 truncate text-sm text-muted-foreground"
                        title={organization.slug}
                      >
                        @{organization.slug}
                      </p>
                      <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
                        {organization.description ||
                          "No description has been added yet."}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-4 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="size-3.5" />
                        Added {formatDate(organization.createdAt)}
                      </span>
                      {organization.timezone ? (
                        <span
                          className="inline-flex items-center gap-1.5"
                          title="Organization timezone"
                        >
                          <MapPin className="size-3.5" />
                          <span className="max-w-32 truncate">
                            {organization.timezone}
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock3 className="size-3.5" />
                          Timezone not set
                        </span>
                      )}
                      <span className="ml-auto font-medium text-blue-700 dark:text-blue-300">
                        Manager access
                      </span>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          )}

          {hasNextPage && organizations.length > 0 ? (
            <div className="flex flex-col items-center gap-2 pt-2">
              <Button
                variant="outline"
                className="min-w-40 rounded-xl"
                disabled={isLoadingMore}
                onClick={() =>
                  void fetchOrganizations(false, organizations.length)
                }
              >
                {isLoadingMore ? (
                  <>
                    <LoaderCircle className="animate-spin" />
                    Loading…
                  </>
                ) : (
                  "Load more organizations"
                )}
              </Button>
              {hasError ? (
                <p className="text-sm text-destructive">
                  Couldn’t load more. Try again.
                </p>
              ) : null}
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
