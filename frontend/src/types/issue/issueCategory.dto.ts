import { ISSUE_PRIORITY } from "@/types/issue/issue.dto";

export const ISSUE_CATEGORY_PRIORITY = ISSUE_PRIORITY;
export const ISSUE_CATEGORY_PRIORITY_DEFAULT = ISSUE_CATEGORY_PRIORITY[1];

export type IssueCategoryPriority = (typeof ISSUE_CATEGORY_PRIORITY)[number];

export type IssueCategory = {
  _id: string;
  organization: string;
  createdBy: string;
  name: string;
  slug: string;
  priority: IssueCategoryPriority;
  isActive: boolean;
  description?: string;

  createdAt: Date | string;
  updatedAt: Date | string;
};
