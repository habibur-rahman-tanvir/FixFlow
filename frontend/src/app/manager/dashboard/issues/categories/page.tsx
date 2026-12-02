// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck

// TODO: Temporary file

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AxiosError } from "axios";
import { Plus, Search, Tags } from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "@/context/auth/AuthContext";
import { api } from "@/lib/axios/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  ISSUE_CATEGORY_PRIORITY,
  ISSUE_CATEGORY_PRIORITY_DEFAULT,
  type IssueCategory,
  type IssueCategoryPriority,
} from "@/types/issue/issueCategory.dto";

const priorityStyles: Record<IssueCategoryPriority, string> = {
  LOW: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  MEDIUM: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400",
  HIGH: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  URGENT: "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400",
};

export function IssueCategoriesPage({ orgId }: { orgId?: string } = {}) {
  const { user } = useAuth();
  const organizationId = orgId ?? user?.managerOf?.[0] ?? "";

  const [categories, setCategories] = useState<IssueCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    name: "",
    description: "",
    priority: ISSUE_CATEGORY_PRIORITY_DEFAULT as IssueCategoryPriority,
    isActive: true,
  });

  const fetchCategories = useCallback(async () => {
    if (!organizationId) {
      setCategories([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const response = await api.get(
        `/api/organizations/${organizationId}/issue/category`,
      );
      setCategories(
        Array.isArray(response.data?.data) ? response.data.data : [],
      );
    } catch (error) {
      console.error(error);
      toast.error("Unable to load issue categories.");
      setCategories([]);
    } finally {
      setIsLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    if (!organizationId) {
      return;
    }

    const loadCategories = async () => {
      try {
        const response = await api.get(
          `/api/organizations/${organizationId}/issue/category`,
        );
        setCategories(
          Array.isArray(response.data?.data) ? response.data.data : [],
        );
      } catch (error) {
        console.error(error);
        toast.error("Unable to load issue categories.");
        setCategories([]);
      } finally {
        setIsLoading(false);
      }
    };

    void loadCategories();
  }, [organizationId]);

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return categories;

    return categories.filter((category) =>
      `${category.name} ${category.description ?? ""} ${category.priority}`
        .toLowerCase()
        .includes(query),
    );
  }, [categories, search]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!organizationId) {
      toast.error("No organization is assigned to this manager account.");
      return;
    }

    if (form.name.trim().length < 2) {
      toast.error("Category name must be at least 2 characters.");
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await api.post(
        `/api/organizations/${organizationId}/issue/category`,
        {
          name: form.name.trim(),
          description: form.description.trim() || undefined,
          priority: form.priority,
          isActive: form.isActive,
        },
      );

      const createdCategory = response.data?.data as IssueCategory | undefined;
      if (createdCategory) {
        setCategories((current) =>
          [...current, createdCategory].sort((a, b) =>
            a.name.localeCompare(b.name),
          ),
        );
      } else {
        await fetchCategories();
      }

      toast.success("Issue category created successfully.");
      setForm({
        name: "",
        description: "",
        priority: ISSUE_CATEGORY_PRIORITY_DEFAULT,
        isActive: true,
      });
      setIsDialogOpen(false);
    } catch (error) {
      const message =
        error instanceof AxiosError ? error.response?.data?.message : undefined;
      toast.error(message ?? "Unable to create issue category.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Organization setup
          </p>
          <h1 className="text-2xl font-bold tracking-tight">
            Issue categories
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Organize and prioritize incoming service requests.
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={<Button />}>
            <Plus />
            Add category
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>Add issue category</DialogTitle>
                <DialogDescription>
                  Create a category technicians can use when working on issues.
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 py-5">
                <div className="grid gap-2">
                  <Label htmlFor="category-name">Name</Label>
                  <Input
                    id="category-name"
                    value={form.name}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }
                    placeholder="e.g. Electrical"
                    minLength={2}
                    maxLength={80}
                    required
                    disabled={isSubmitting}
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="category-description">Description</Label>
                  <textarea
                    id="category-description"
                    value={form.description}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        description: event.target.value,
                      }))
                    }
                    placeholder="Optional details about this category"
                    maxLength={300}
                    rows={3}
                    disabled={isSubmitting}
                    className="w-full resize-none rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 dark:bg-input/30"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="grid gap-2">
                    <Label htmlFor="category-priority">Priority</Label>
                    <select
                      id="category-priority"
                      value={form.priority}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          priority: event.target.value as IssueCategoryPriority,
                        }))
                      }
                      disabled={isSubmitting}
                      className="h-8 rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {ISSUE_CATEGORY_PRIORITY.map((priority) => (
                        <option key={priority} value={priority}>
                          {priority}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="category-active">Status</Label>
                    <label
                      id="category-active"
                      className="flex h-8 items-center gap-2 rounded-lg border border-input px-2.5 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={form.isActive}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            isActive: event.target.checked,
                          }))
                        }
                        disabled={isSubmitting}
                        className="size-4 accent-primary"
                      />
                      Active
                    </label>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting || !organizationId}
                >
                  {isSubmitting ? "Adding..." : "Add category"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3">
        <Search className="size-4 shrink-0 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search categories"
          className="border-0 shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
      </div>

      {!organizationId ? (
        <div className="rounded-xl border border-dashed border-border py-16 text-center">
          <Tags className="mx-auto size-8 text-muted-foreground" />
          <h2 className="mt-3 font-semibold">No organization assigned</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            An organization must be assigned to this manager account first.
          </p>
        </div>
      ) : isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="rounded-xl border border-border p-4">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="mt-3 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-20" />
            </div>
          ))}
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-16 text-center">
          <Tags className="mx-auto size-8 text-muted-foreground" />
          <h2 className="mt-3 font-semibold">
            {search ? "No matching categories" : "No issue categories yet"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {search
              ? "Try a different search term."
              : "Add the first category for your organization."}
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCategories.map((category) => (
            <article
              key={category._id}
              className="rounded-xl border border-border bg-card p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate font-semibold">{category.name}</h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    /{category.slug}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={priorityStyles[category.priority]}
                >
                  {category.priority}
                </Badge>
              </div>

              <p className="mt-3 min-h-10 text-sm text-muted-foreground">
                {category.description || "No description provided."}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                <span className="text-xs text-muted-foreground">Status</span>
                <Badge variant={category.isActive ? "secondary" : "outline"}>
                  {category.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default IssueCategoriesPage;
