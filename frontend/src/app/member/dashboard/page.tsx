"use client";

import {
  useMemo,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  ArrowRight,
  Bell,
  Check,
  ChevronLeft,
  CircleHelp,
  Clock3,
  FileText,
  Home,
  ImagePlus,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  Send,
  SlidersHorizontal,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import { useAuth } from "@/context/auth/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Status = "In progress" | "Awaiting review" | "Resolved" | "Submitted";
type View = "home" | "requests" | "new";
type RequestItem = {
  id: string;
  title: string;
  category: string;
  location: string;
  status: Status;
  updated: string;
  created: string;
  comments: number;
  color: string;
  description: string;
  assignee: string;
  messages: {
    author: string;
    role: string;
    text: string;
    time: string;
    mine?: boolean;
  }[];
};

const seedRequests: RequestItem[] = [
  {
    id: "FF-2841",
    title: "Water leak under the kitchen sink",
    category: "Plumbing",
    location: "Building A · Floor 3 · Unit 3B",
    status: "In progress",
    updated: "12 min ago",
    created: "Today, 9:18 AM",
    comments: 2,
    color: "blue",
    description:
      "There is a steady drip under the kitchen sink. I placed a bowl underneath for now, but the cabinet floor is getting wet.",
    assignee: "Daniel R.",
    messages: [
      {
        author: "You",
        role: "Member",
        text: "There is a steady drip under the kitchen sink. I placed a bowl underneath for now, but the cabinet floor is getting wet.",
        time: "9:18 AM",
        mine: true,
      },
      {
        author: "Daniel R.",
        role: "Technician",
        text: "Thanks for the details. I’m on my way and should be there within 30 minutes.",
        time: "9:34 AM",
      },
      {
        author: "You",
        role: "Member",
        text: "Great, I’ll be home. Please ring the doorbell when you arrive.",
        time: "9:38 AM",
        mine: true,
      },
    ],
  },
  {
    id: "FF-2817",
    title: "Hallway light is flickering",
    category: "Electrical",
    location: "Building A · Floor 3 · Hallway",
    status: "Awaiting review",
    updated: "Yesterday",
    created: "Dec 7, 2026",
    comments: 1,
    color: "amber",
    description:
      "The light outside apartment 3B has been flickering since yesterday evening.",
    assignee: "Maya T.",
    messages: [
      {
        author: "Maya T.",
        role: "Technician",
        text: "The fixture has been replaced. Please let us know if the light flickers again.",
        time: "Yesterday, 3:42 PM",
      },
    ],
  },
  {
    id: "FF-2764",
    title: "Bedroom window won’t close fully",
    category: "Carpentry",
    location: "Building A · Floor 3 · Unit 3B",
    status: "Resolved",
    updated: "Dec 4",
    created: "Dec 2, 2026",
    comments: 3,
    color: "emerald",
    description:
      "The bedroom window gets stuck about an inch before it closes, letting in cold air.",
    assignee: "Daniel R.",
    messages: [
      {
        author: "Daniel R.",
        role: "Technician",
        text: "Adjusted the window track and confirmed it closes securely now.",
        time: "Dec 4, 11:20 AM",
      },
    ],
  },
];

const statusStyles: Record<Status, string> = {
  "In progress":
    "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300",
  "Awaiting review":
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300",
  Resolved:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300",
  Submitted:
    "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950/50 dark:text-violet-300",
};

const statusDot: Record<Status, string> = {
  "In progress": "bg-blue-500",
  "Awaiting review": "bg-amber-500",
  Resolved: "bg-emerald-500",
  Submitted: "bg-violet-500",
};

const subscribeToDate = () => () => {};

function getClientDate() {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());
}

function getServerDate() {
  return "";
}

export default function MemberDashboardPage() {
  const { user } = useAuth();
  const [view, setView] = useState<View>("home");
  const [requests, setRequests] = useState(seedRequests);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState("All requests");
  const [search, setSearch] = useState("");
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const currentDate = useSyncExternalStore(
    subscribeToDate,
    getClientDate,
    getServerDate,
  );

  const selected =
    requests.find((request) => request.id === selectedId) ?? null;
  const visibleRequests = useMemo(
    () =>
      requests.filter((request) => {
        const matchesStatus =
          filter === "All requests" || request.status === filter;
        const query = search.trim().toLowerCase();
        return (
          matchesStatus &&
          (!query ||
            `${request.title} ${request.id} ${request.category} ${request.location}`
              .toLowerCase()
              .includes(query))
        );
      }),
    [filter, requests, search],
  );
  const activeCount = requests.filter(
    (request) =>
      request.status === "In progress" || request.status === "Submitted",
  ).length;
  const firstName = user?.name?.trim().split(/\s+/)[0] || "Alex";

  function openRequest(id: string) {
    setSelectedId(id);
    setView("requests");
  }

  function addComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!comment.trim() || !selected) return;
    setRequests((current) =>
      current.map((request) =>
        request.id === selected.id
          ? {
              ...request,
              comments: request.comments + 1,
              updated: "Just now",
              messages: [
                ...request.messages,
                {
                  author: "You",
                  role: "Member",
                  text: comment.trim(),
                  time: "Just now",
                  mine: true,
                },
              ],
            }
          : request,
      ),
    );
    setComment("");
  }

  function createRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") || "").trim();
    const description = String(form.get("description") || "").trim();
    if (!title || !description) return;
    const id = `FF-${2842 + requests.length - seedRequests.length}`;
    const item: RequestItem = {
      id,
      title,
      description,
      category: String(form.get("category") || "General"),
      location: String(form.get("location") || "Building A · Unit 3B"),
      status: "Submitted",
      updated: "Just now",
      created: "Just now",
      comments: 0,
      color: "violet",
      assignee: "Being assigned",
      messages: [],
    };
    setRequests((current) => [item, ...current]);
    setSelectedId(id);
    setSubmitted(true);
    setView("requests");
    event.currentTarget.reset();
  }

  return (
    <div className="min-h-[calc(100svh-4rem)] bg-[#f7f9fc] pb-24 text-slate-900 dark:bg-[#090e18] dark:text-slate-100 md:pb-8">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-7 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {currentDate}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              Good morning, {firstName} <span aria-hidden="true">👋</span>
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Your home, taken care of.
            </p>
          </div>
          <Button
            variant="outline"
            size="icon"
            aria-label="Notifications"
            className="relative h-10 w-10 rounded-full border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
          >
            <Bell className="size-4" />
            <span className="absolute right-2 top-2 size-2 rounded-full bg-sky-500 ring-2 ring-white dark:ring-slate-900" />
          </Button>
        </div>

        <div className="mb-6 hidden gap-2 md:flex">
          {(
            [
              ["home", Home, "Overview"],
              ["requests", FileText, "My requests"],
              ["new", Plus, "Report an issue"],
            ] as const
          ).map(([key, Icon, label]) => (
            <button
              key={key}
              onClick={() => {
                setView(key);
                if (key === "new") setSubmitted(false);
              }}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium transition",
                view === key
                  ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
                  : "text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white",
              )}
            >
              <Icon className="size-4" />
              {label}
            </button>
          ))}
        </div>

        {view === "home" && (
          <>
            <section className="relative mb-6 overflow-hidden rounded-3xl bg-linear-to-br from-sky-600 via-blue-600 to-indigo-700 p-5 text-white shadow-lg shadow-blue-900/10 sm:p-7">
              <div className="pointer-events-none absolute -right-12 -top-20 size-64 rounded-full border border-white/10" />
              <div className="pointer-events-none absolute -right-2 -top-10 size-44 rounded-full border border-white/10" />
              <div className="relative max-w-xl">
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-blue-50">
                  <Sparkles className="size-3" /> Resident support
                </div>
                <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                  Something needs fixing?
                </h2>
                <p className="mt-1.5 max-w-md text-sm leading-relaxed text-blue-100">
                  Tell us what’s going on. Our team will take it from here and
                  keep you in the loop.
                </p>
                <Button
                  onClick={() => {
                    setSubmitted(false);
                    setView("new");
                  }}
                  className="mt-5 h-11 rounded-xl bg-white px-4 font-semibold text-blue-700 hover:bg-blue-50"
                >
                  <Plus className="size-4" /> Report an issue{" "}
                  <ArrowRight className="ml-1 size-4" />
                </Button>
              </div>
            </section>

            <section className="mb-6 grid grid-cols-3 gap-2.5 sm:gap-4">
              <MetricCard
                icon={Clock3}
                label="Active"
                value={activeCount}
                tone="blue"
                onClick={() => {
                  setFilter("In progress");
                  setView("requests");
                }}
              />
              <MetricCard
                icon={MessageCircle}
                label="Updates"
                value={requests.reduce(
                  (sum, request) => sum + request.comments,
                  0,
                )}
                tone="violet"
                onClick={() => {
                  setFilter("All requests");
                  setView("requests");
                }}
              />
              <MetricCard
                icon={Check}
                label="Resolved"
                value={
                  requests.filter((request) => request.status === "Resolved")
                    .length
                }
                tone="green"
                onClick={() => {
                  setFilter("Resolved");
                  setView("requests");
                }}
              />
            </section>

            <section className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/2 dark:border-slate-800 dark:bg-slate-900/70 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold">Recent requests</h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Your latest maintenance updates
                  </p>
                </div>
                <button
                  onClick={() => {
                    setFilter("All requests");
                    setView("requests");
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 dark:text-blue-300"
                >
                  See all <ArrowRight className="size-3.5" />
                </button>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {requests.slice(0, 3).map((request) => (
                  <RequestRow
                    key={request.id}
                    request={request}
                    onClick={() => openRequest(request.id)}
                  />
                ))}
              </div>
            </section>
            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-400">
              <CircleHelp className="size-3.5" /> Need help?{" "}
              <a
                href="mailto:support@fixflow.app"
                className="font-medium text-slate-600 underline decoration-slate-300 underline-offset-2 dark:text-slate-300"
              >
                Contact support
              </a>
            </div>
          </>
        )}

        {view === "requests" && (
          <section>
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                  Your activity
                </p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                  My requests
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Track progress and message your maintenance team.
                </p>
              </div>
              <Button
                onClick={() => {
                  setSubmitted(false);
                  setView("new");
                }}
                className="h-10 rounded-xl"
              >
                <Plus className="size-4" /> New request
              </Button>
            </div>
            {submitted && (
              <div className="mb-4 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                <Check className="size-4" /> Request submitted. We’ll keep you
                updated here.
              </div>
            )}
            <div
              className={cn(
                "grid gap-5",
                selected
                  ? "lg:grid-cols-[minmax(0,0.9fr)_minmax(360px,1.1fr)]"
                  : "grid-cols-1",
              )}
            >
              <div className="min-w-0 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 sm:p-5">
                <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
                  {[
                    "All requests",
                    "In progress",
                    "Awaiting review",
                    "Resolved",
                    "Submitted",
                  ].map((item) => (
                    <button
                      key={item}
                      onClick={() => setFilter(item)}
                      className={cn(
                        "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                        filter === item
                          ? "border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900"
                          : "border-slate-200 text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400",
                      )}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <div className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search requests"
                    className="h-10 rounded-xl border-slate-200 pl-9 dark:border-slate-700"
                  />
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {visibleRequests.map((request) => (
                    <RequestRow
                      key={request.id}
                      request={request}
                      selected={selectedId === request.id}
                      onClick={() => setSelectedId(request.id)}
                    />
                  ))}
                  {visibleRequests.length === 0 && (
                    <div className="py-12 text-center">
                      <SlidersHorizontal className="mx-auto size-5 text-slate-400" />
                      <p className="mt-2 text-sm font-medium">
                        No matching requests
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Try another search or status filter.
                      </p>
                    </div>
                  )}
                </div>
              </div>
              {selected && (
                <RequestDetail
                  request={selected}
                  comment={comment}
                  setComment={setComment}
                  onBack={() => setSelectedId(null)}
                  onSubmit={addComment}
                />
              )}
              {!selected && (
                <div className="hidden items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/50 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/30 lg:flex">
                  <div>
                    <MessageCircle className="mx-auto size-6 text-slate-400" />
                    <p className="mt-3 font-medium text-slate-700 dark:text-slate-300">
                      Select a request to see its updates
                    </p>
                    <p className="mt-1 text-xs">
                      Your messages and progress will show here.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {view === "new" && (
          <section className="mx-auto max-w-3xl">
            <button
              onClick={() => setView("home")}
              className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              <ChevronLeft className="size-4" /> Back to overview
            </button>
            <div className="mb-5">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                Resident support
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                Report an issue
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Share a few details and we’ll get the right person on it.
              </p>
            </div>
            <form
              onSubmit={createRequest}
              className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 sm:p-7"
            >
              <div className="space-y-5">
                <FormField
                  label="What needs attention?"
                  hint="A short title helps our team understand the issue quickly."
                >
                  <Input
                    name="title"
                    required
                    placeholder="e.g. Water leak under the kitchen sink"
                    className="h-11 rounded-xl border-slate-200 dark:border-slate-700"
                  />
                </FormField>
                <FormField label="Tell us a little more">
                  <textarea
                    name="description"
                    required
                    rows={4}
                    placeholder="When did it start? Is anything else affected?"
                    className="w-full resize-y rounded-xl border border-slate-200 bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus-visible:border-blue-500 focus-visible:ring-3 focus-visible:ring-blue-500/15 dark:border-slate-700"
                  />
                </FormField>
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField label="Category">
                    <select
                      name="category"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-transparent px-3 text-sm outline-none focus:border-blue-500 dark:border-slate-700"
                    >
                      <option>Plumbing</option>
                      <option>Electrical</option>
                      <option>Heating & cooling</option>
                      <option>Appliance</option>
                      <option>Carpentry</option>
                      <option>Other</option>
                    </select>
                  </FormField>
                  <FormField label="Where is it?">
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        name="location"
                        placeholder="Building, floor, room"
                        className="h-11 rounded-xl border-slate-200 pl-9 dark:border-slate-700"
                      />
                    </div>
                  </FormField>
                </div>
                <FormField
                  label="Add a photo"
                  hint="A photo can help our team understand the problem. (Optional)"
                >
                  <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 text-center transition hover:border-blue-400 hover:bg-blue-50/50 dark:border-slate-700 dark:bg-slate-950/30 dark:hover:bg-blue-950/20">
                    <ImagePlus className="size-5 text-slate-400" />
                    <span className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                      Tap to add a photo
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-400">
                      JPG, PNG up to 10 MB
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="sr-only"
                    />
                  </label>
                </FormField>
                <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-5 dark:border-slate-800 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setView("home")}
                    className="h-11 rounded-xl px-5"
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="h-11 rounded-xl px-5">
                    <Send className="size-4" /> Submit request
                  </Button>
                </div>
              </div>
            </form>
            <p className="mt-4 text-center text-xs text-slate-400">
              For urgent emergencies, contact building management directly.
            </p>
          </section>
        )}
      </div>

      <nav
        aria-label="Member dashboard navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur-lg dark:border-slate-800 dark:bg-slate-950/95 md:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-3">
          {(
            [
              ["home", Home, "Home"],
              ["requests", FileText, "Requests"],
              ["new", Plus, "Report"],
            ] as const
          ).map(([key, Icon, label]) => (
            <button
              key={key}
              onClick={() => {
                setView(key);
                if (key === "new") setSubmitted(false);
              }}
              className={cn(
                "flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium transition",
                view === key
                  ? "text-blue-700 dark:text-blue-300"
                  : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200",
              )}
            >
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-xl",
                  view === key && "bg-blue-50 dark:bg-blue-950/60",
                )}
              >
                <Icon className="size-4.5" />
              </span>
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  tone,
  onClick,
}: {
  icon: typeof Home;
  label: string;
  value: number;
  tone: "blue" | "violet" | "green";
  onClick: () => void;
}) {
  const tones = {
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300",
    violet:
      "bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-300",
    green:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300",
  };
  return (
    <button
      onClick={onClick}
      className="rounded-2xl border border-slate-200/80 bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70 sm:rounded-3xl sm:p-5"
    >
      <div
        className={cn(
          "mb-2 flex size-8 items-center justify-center rounded-xl sm:mb-4 sm:size-10",
          tones[tone],
        )}
      >
        <Icon className="size-4" />
      </div>
      <p className="text-xl font-semibold tabular-nums sm:text-2xl">{value}</p>
      <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400 sm:text-sm">
        {label}
      </p>
    </button>
  );
}

function RequestRow({
  request,
  onClick,
  selected = false,
}: {
  request: RequestItem;
  onClick: () => void;
  selected?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "group flex w-full items-center gap-3 py-3.5 text-left transition sm:gap-4",
        selected && "rounded-xl bg-blue-50/80 px-3 dark:bg-blue-950/30",
      )}
    >
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-2xl",
          request.color === "blue"
            ? "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300"
            : request.color === "amber"
              ? "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300"
              : request.color === "emerald"
                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300"
                : "bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-300",
        )}
      >
        <Wrench className="size-4.25" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate text-[13px] font-semibold text-slate-800 group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-300 sm:text-sm">
            {request.title}
          </span>
          <span
            className={cn(
              "hidden shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium sm:inline-flex",
              statusStyles[request.status],
            )}
          >
            {request.status}
          </span>
        </span>
        <span className="mt-1 flex min-w-0 items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span>{request.id}</span>
          <span className="size-0.5 rounded-full bg-slate-400" />
          <span className="truncate">{request.location}</span>
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1.5">
        <span className="text-[10px] text-slate-400 sm:text-xs">
          {request.updated}
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1 text-[10px] font-medium sm:hidden",
            request.status === "Resolved"
              ? "text-emerald-600 dark:text-emerald-400"
              : request.status === "Awaiting review"
                ? "text-amber-600 dark:text-amber-400"
                : "text-blue-600 dark:text-blue-400",
          )}
        >
          <span
            className={cn("size-1.5 rounded-full", statusDot[request.status])}
          />
          {request.status}
        </span>
        <span className="hidden items-center gap-1 text-[10px] text-slate-400 sm:inline-flex">
          <MessageCircle className="size-3" />
          {request.comments}
        </span>
      </span>
    </button>
  );
}

function RequestDetail({
  request,
  comment,
  setComment,
  onBack,
  onSubmit,
}: {
  request: RequestItem;
  comment: string;
  setComment: (value: string) => void;
  onBack: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-[#f7f9fc] dark:bg-[#090e18] lg:static lg:z-auto lg:max-h-[calc(100svh-12rem)] lg:rounded-3xl lg:border lg:border-slate-200/80 lg:bg-white lg:shadow-sm dark:lg:border-slate-800 dark:lg:bg-slate-900/70">
      <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900 lg:rounded-t-3xl lg:bg-transparent">
        <button
          onClick={onBack}
          className="flex size-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Back to requests"
        >
          <ChevronLeft className="size-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-medium text-slate-400">{request.id}</p>
          <h3 className="truncate text-sm font-semibold">{request.title}</h3>
        </div>
        <span
          className={cn(
            "rounded-full border px-2.5 py-1 text-[10px] font-medium",
            statusStyles[request.status],
          )}
        >
          {request.status}
        </span>
        <button
          onClick={onBack}
          className="hidden size-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 lg:flex"
          aria-label="Close details"
        >
          <X className="size-4" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 sm:p-5">
        <div className="mb-4 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-950/50">
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {request.description}
          </p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
            <span>{request.category}</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3" />
              {request.location}
            </span>
            <span>Created {request.created}</span>
          </div>
        </div>
        <div className="mb-4 flex items-center justify-between">
          <p className="text-xs font-semibold">
            Conversation{" "}
            <span className="ml-1 text-slate-400">{request.comments}</span>
          </p>
          <p className="text-[10px] text-slate-400">Team: {request.assignee}</p>
        </div>
        <div className="space-y-3">
          {request.messages.length ? (
            request.messages.map((message, index) => (
              <div
                key={`${request.id}-${index}`}
                className={cn("flex", message.mine && "justify-end")}
              >
                <div
                  className={cn(
                    "max-w-[88%] rounded-2xl px-3.5 py-2.5",
                    message.mine
                      ? "rounded-br-md bg-blue-600 text-white"
                      : "rounded-bl-md border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900",
                  )}
                >
                  <div
                    className={cn(
                      "mb-1 flex items-center gap-2 text-[10px]",
                      message.mine ? "text-blue-100" : "text-slate-400",
                    )}
                  >
                    <span
                      className={cn(
                        "font-semibold",
                        message.mine && "text-white",
                      )}
                    >
                      {message.author}
                    </span>
                    <span>{message.role}</span>
                    <span className="ml-auto">{message.time}</span>
                  </div>
                  <p
                    className={cn(
                      "text-xs leading-relaxed",
                      message.mine
                        ? "text-white"
                        : "text-slate-700 dark:text-slate-300",
                    )}
                  >
                    {message.text}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="py-8 text-center text-xs text-slate-400">
              No messages yet. Send a message to your maintenance team.
            </div>
          )}
        </div>
      </div>
      <form
        onSubmit={onSubmit}
        className="flex items-center gap-2 border-t border-slate-200 bg-white p-3 pb-[max(env(safe-area-inset-bottom),12px)] dark:border-slate-800 dark:bg-slate-900 lg:rounded-b-3xl lg:pb-3"
      >
        <Input
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="Write a message..."
          className="h-10 rounded-xl border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-950"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!comment.trim()}
          className="size-10 shrink-0 rounded-xl"
          aria-label="Send message"
        >
          <Send className="size-4" />
        </Button>
      </form>
    </div>
  );
}

function FormField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">
        {label}
      </span>
      {children}
      {hint && (
        <span className="mt-1.5 block text-[11px] text-slate-400">{hint}</span>
      )}
    </label>
  );
}
