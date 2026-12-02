"use client";

import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import {
  Building2,
  ListFilter,
  Tags,
  Wrench,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";

const sections = [
  { label: "Overview", href: "", icon: Building2 },
  { label: "Technicians", href: "technicians", icon: Wrench },
  { label: "Issues", href: "issues", icon: ListFilter },
  {
    label: "Categories",
    href: "issues/categories",
    icon: Tags,
  },
  { label: "Members", href: "members", icon: Users },
];

export default function OrgLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { orgId } = useParams<{ orgId: string }>();
  const overviewHref = `/manager/dashboard/organization/${orgId}`;

  return (
    <div>
      <nav
        aria-label="Organization navigation"
        className="sticky top-16 z-30 border-b border-border/70 bg-background/95 px-3 backdrop-blur-xl sm:px-6"
      >
        <ul className="flex h-14 items-center gap-1 overflow-x-auto">
          {sections.map(({ label, href, icon: Icon }) => {
            const target = href ? `${overviewHref}/${href}` : overviewHref;
            const active = href
              ? pathname === target ||
                (href !== "issues" && pathname.startsWith(`${target}/`))
              : pathname === overviewHref;

            return (
              <li key={label} className="shrink-0">
                <Link
                  href={target}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    active
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                  }`}
                >
                  <Icon className="size-4" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {children}
    </div>
  );
}
