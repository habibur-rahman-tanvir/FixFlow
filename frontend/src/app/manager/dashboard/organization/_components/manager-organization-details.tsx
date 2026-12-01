"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Clock3,
  Mail,
  MapPin,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { AxiosError } from "axios";
import type { LucideIcon } from "lucide-react";
import { api } from "@/lib/axios/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Person = {
  name?: string;
  email?: string;
};

type Organization = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  timezone?: string;
  logo?: { url?: string };
  banner?: { url?: string };
  createdAt?: string;
  updatedAt?: string;
  manager?: Person | null;
  createdBy?: Person | null;
};

type OrganizationResponse = { data?: Organization };

type LoadState = "loading" | "ready" | "not-found" | "error";

const formatDate = (value?: string) => {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return new Intl.DateTimeFormat(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
};

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "OR";

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl border bg-muted/25 p-4">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background text-muted-foreground shadow-sm">
        <Icon className="size-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="mt-1 break-words text-sm font-medium text-foreground">
          {value}
        </p>
      </div>
    </div>
  );
}

export function ManagerOrganizationDetails({ orgId }: { orgId: string }) {
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [state, setState] = useState<LoadState>("loading");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const loadOrganization = async () => {
      setState("loading");
      try {
        const response = await api.get<OrganizationResponse>(
          `/api/organizations/managed/${encodeURIComponent(orgId)}`,
          { signal: controller.signal },
        );

        if (!response.data?.data) {
          setOrganization(null);
          setState("not-found");
          return;
        }

        setOrganization(response.data.data);
        setState("ready");
      } catch (error) {
        if (controller.signal.aborted) return;
        setOrganization(null);
        setState(
          error instanceof AxiosError && error.response?.status === 404
            ? "not-found"
            : "error",
        );
      }
    };

    void loadOrganization();
    return () => controller.abort();
  }, [orgId, reloadKey]);

  return (
    <main className="min-h-full bg-muted/30 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <Link
          href="/manager/dashboard/organization"
          className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" />
          All organizations
        </Link>

        {state === "loading" ? (
          <div className="space-y-6" aria-label="Loading organization details">
            <div className="h-56 animate-pulse rounded-3xl bg-muted sm:h-64" />
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
              <div className="h-64 animate-pulse rounded-2xl bg-muted" />
              <div className="h-64 animate-pulse rounded-2xl bg-muted" />
            </div>
          </div>
        ) : state !== "ready" || !organization ? (
          <Card className="border-dashed py-10 text-center sm:py-14">
            <CardHeader>
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-700 dark:text-blue-300">
                {state === "not-found" ? (
                  <Building2 className="size-6" />
                ) : (
                  <Clock3 className="size-6" />
                )}
              </div>
              <CardTitle className="mt-3 text-xl">
                {state === "not-found"
                  ? "Organization not found"
                  : "We couldn’t load this organization"}
              </CardTitle>
              <CardDescription className="mx-auto max-w-md">
                {state === "not-found"
                  ? "It may have been removed or may no longer be assigned to your account."
                  : "Check your connection and try again."}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col justify-center gap-3 sm:flex-row">
              {state === "error" ? (
                <Button onClick={() => setReloadKey((key) => key + 1)}>
                  Try again
                </Button>
              ) : null}
              <Button
                variant="outline"
                render={<Link href="/manager/dashboard/organization" />}
              >
                Back to organizations
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <section
              className="relative isolate overflow-hidden rounded-3xl border bg-slate-950 text-white shadow-sm"
              style={
                organization.banner?.url
                  ? {
                      backgroundImage: `linear-gradient(110deg, rgba(2, 6, 23, 0.92), rgba(15, 23, 42, 0.58)), url("${organization.banner.url}")`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }
                  : undefined
              }
            >
              <div className="absolute -right-16 -top-24 -z-10 size-80 rounded-full bg-blue-500/20 blur-3xl" />
              <div className="flex min-h-60 flex-col justify-between gap-8 p-6 sm:min-h-64 sm:p-9">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-blue-100 backdrop-blur">
                    <ShieldCheck className="size-3.5" />
                    Manager access
                  </span>
                  <span className="rounded-full border border-emerald-200/30 bg-emerald-400/15 px-3 py-1.5 text-xs font-medium text-emerald-100">
                    Assigned to you
                  </span>
                </div>

                <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
                  <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white/10 text-xl font-semibold text-white shadow-lg backdrop-blur sm:size-20">
                    {organization.logo?.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={organization.logo.url}
                        alt={`${organization.name} logo`}
                        className="size-full object-cover"
                      />
                    ) : (
                      initials(organization.name)
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-blue-100/75">
                      Organization
                    </p>
                    <h1 className="mt-2 break-words text-3xl font-semibold tracking-tight sm:text-4xl">
                      {organization.name}
                    </h1>
                    <p className="mt-2 break-all text-sm text-white/70">
                      /{organization.slug}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-xl">Organization overview</CardTitle>
                    <CardDescription>
                      Key information about the organization you manage.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <p className="text-sm leading-7 text-muted-foreground">
                      {organization.description ||
                        "No organization description has been added yet."}
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <DetailItem
                        icon={Building2}
                        label="Organization name"
                        value={organization.name}
                      />
                      <DetailItem
                        icon={MapPin}
                        label="URL slug"
                        value={organization.slug}
                      />
                      <DetailItem
                        icon={Clock3}
                        label="Timezone"
                        value={organization.timezone || "Not specified"}
                      />
                      <DetailItem
                        icon={CalendarDays}
                        label="Created"
                        value={formatDate(organization.createdAt)}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Organization contacts</CardTitle>
                  <CardDescription>
                    People connected to this organization.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-3 rounded-xl border bg-muted/25 p-4">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-300">
                      <UserRound className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {organization.manager?.name || "You"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Organization manager
                      </p>
                    </div>
                  </div>

                  {organization.manager?.email ? (
                    <div className="flex items-start gap-3 rounded-xl border bg-muted/25 p-4">
                      <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                      <div className="min-w-0">
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                          Contact email
                        </p>
                        <a
                          href={`mailto:${organization.manager.email}`}
                          className="mt-1 block break-all text-sm font-medium text-primary hover:underline"
                        >
                          {organization.manager.email}
                        </a>
                      </div>
                    </div>
                  ) : null}

                  <div className="rounded-xl border bg-muted/25 p-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Created by
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      {organization.createdBy?.name || "FixFlow administrator"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Last updated {formatDate(organization.updatedAt)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
