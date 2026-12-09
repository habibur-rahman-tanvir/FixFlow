import mongoose from "mongoose";
import { AppError } from "../error/App.error.js";
import { IssueCategoryModel } from "../model/issueCategory.model.js";
import { OrganizationModel } from "../model/organization.model.js";
import { Issue } from "../model/issue.model.js";
import { normalizeObjectId, normalizeText } from "../utils/util.js";
import type { Role } from "../dto/user/user.dto.js";
import {
  ISSUE_CATEGORY_PRIORITY,
  ISSUE_CATEGORY_PRIORITY_DEFAULT,
  type IssueCategoryPriority,
} from "../dto/issue/issueCategory.dto.js";
import {
  createSlugForIssueCategory,
  ensureOrgManagerAccess,
} from "./aggrement.service.js";

export type CreateIssueCategoryProps = {
  organizationId: string | mongoose.Types.ObjectId;
  role: Role;
  createdBy: string | mongoose.Types.ObjectId;

  name: string;
  description?: string;
  priority?: IssueCategoryPriority | string;
  isActive?: boolean;
};

export type GetIssueCategoriesProps = {
  organizationId: string | mongoose.Types.ObjectId;
  includeInactive?: boolean;
};

export const createIssueCategoryForOrg = async (
  props: CreateIssueCategoryProps,
) => {
  const _organizationId = normalizeObjectId(props.organizationId);
  const _createdBy = normalizeObjectId(props.createdBy);

  if (!_organizationId) {
    throw new AppError("Organization id is required", 400);
  }

  if (!_createdBy) {
    throw new AppError("Authentication required", 401);
  }

  if (props.role !== "admin") {
    await ensureOrgManagerAccess({
      orgId: _organizationId,
      userId: _createdBy,
    });
  }

  const name = normalizeText(props.name);
  const description = normalizeText(props.description);
  const isActive = typeof props.isActive === "boolean" ? props.isActive : true;
  let priority = normalizeText(
    props.priority,
  )?.toUpperCase() as IssueCategoryPriority;

  priority = ISSUE_CATEGORY_PRIORITY.includes(priority)
    ? priority
    : ISSUE_CATEGORY_PRIORITY_DEFAULT;

  if (!name || name.length < 2) {
    throw new AppError(
      "Issue category name is required and must be at least 2 characters long",
      400,
    );
  }

  const slug = await createSlugForIssueCategory(_organizationId, name);

  const categoryPayload = {
    organization: _organizationId,
    name,
    slug,
    priority,
    isActive,
    createdBy: _createdBy,
    ...(description ? { description } : {}),
  };

  const category = await IssueCategoryModel.create(categoryPayload);

  return category && typeof category.toObject === "function"
    ? category.toObject()
    : category;
};

export const getIssueCategoriesFromOrg = async ({
  organizationId,
  includeInactive = true,
}: GetIssueCategoriesProps) => {
  const _organizationId = normalizeObjectId(organizationId);

  if (!_organizationId) {
    throw new AppError("Organization id is required", 400);
  }

  const organization = await OrganizationModel.findById(_organizationId).lean();

  if (!organization) {
    throw new AppError("Organization not found", 404);
  }

  const query: Record<string, unknown> = { organization: _organizationId };

  if (!includeInactive) {
    query.isActive = true;
  }

  return IssueCategoryModel.find(query).sort({ isActive: -1, name: 1 }).lean();
};

export const updateIssueCategoryForOrg = async ({
  organizationId,
  categoryId,
  actorId,
  role,
  name,
  description,
  priority,
  isActive,
}: {
  organizationId: string;
  categoryId: string;
  actorId: string;
  role: Role;
  name?: string;
  description?: string;
  priority?: string;
  isActive?: boolean;
}) => {
  const _organizationId = normalizeObjectId(organizationId);
  const _categoryId = normalizeObjectId(categoryId);
  const _actorId = normalizeObjectId(actorId);
  if (!_organizationId || !_categoryId) {
    throw new AppError("Organization and category ids are required", 400);
  }
  if (!_actorId) throw new AppError("Authentication required", 401);
  if (role !== "admin") {
    await ensureOrgManagerAccess({ orgId: _organizationId, userId: _actorId });
  }

  const category = await IssueCategoryModel.findOne({
    _id: _categoryId,
    organization: _organizationId,
  });
  if (!category) throw new AppError("Issue category not found", 404);

  if (name !== undefined) {
    if (typeof name !== "string") {
      throw new AppError("Issue category name must be text", 400);
    }
    const normalizedName = normalizeText(name);
    if (!normalizedName || normalizedName.length < 2) {
      throw new AppError(
        "Issue category name must be at least 2 characters long",
        400,
      );
    }
    if (normalizedName !== category.name) {
      category.name = normalizedName;
      category.slug = await createSlugForIssueCategory(
        _organizationId,
        normalizedName,
        category._id,
      );
    }
  }
  if (description !== undefined) {
    if (typeof description !== "string") {
      throw new AppError("Issue category description must be text", 400);
    }
    category.description = normalizeText(description) ?? "";
  }
  if (priority !== undefined) {
    if (typeof priority !== "string") {
      throw new AppError("Invalid issue category priority", 400);
    }
    const normalizedPriority = normalizeText(priority)?.toUpperCase();
    if (
      !normalizedPriority ||
      !ISSUE_CATEGORY_PRIORITY.includes(
        normalizedPriority as IssueCategoryPriority,
      )
    ) {
      throw new AppError("Invalid issue category priority", 400);
    }
    category.priority = normalizedPriority as IssueCategoryPriority;
  }
  if (isActive !== undefined) {
    if (typeof isActive !== "boolean")
      throw new AppError("isActive must be a boolean", 400);
    category.isActive = isActive;
  }

  await category.save();
  return category.toObject();
};

export const deleteIssueCategoryFromOrg = async ({
  organizationId,
  categoryId,
  actorId,
  role,
}: {
  organizationId: string;
  categoryId: string;
  actorId: string;
  role: Role;
}) => {
  const _organizationId = normalizeObjectId(organizationId);
  const _categoryId = normalizeObjectId(categoryId);
  const _actorId = normalizeObjectId(actorId);
  if (!_organizationId || !_categoryId) {
    throw new AppError("Organization and category ids are required", 400);
  }
  if (!_actorId) throw new AppError("Authentication required", 401);
  if (role !== "admin") {
    await ensureOrgManagerAccess({ orgId: _organizationId, userId: _actorId });
  }

  const category = await IssueCategoryModel.findOne({
    _id: _categoryId,
    organization: _organizationId,
  });
  if (!category) throw new AppError("Issue category not found", 404);

  if (
    await Issue.exists({
      organization: _organizationId,
      issueCategory: _categoryId,
    })
  ) {
    throw new AppError(
      "This category is used by existing issues. Deactivate it instead.",
      409,
    );
  }
  await category.deleteOne();
};
