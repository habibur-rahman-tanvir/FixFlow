import type { RequestHandler } from "express";
import {
  createIssueCategoryForOrg,
  deleteIssueCategoryFromOrg,
  getIssueCategoriesFromOrg,
  updateIssueCategoryForOrg,
} from "../services/issueCategory.service.js";

const getParamString = (value: string | string[] | undefined): string =>
  Array.isArray(value) ? (value[0] ?? "") : (value ?? "");

export const createIssueCategory: RequestHandler = async (req, res, next) => {
  try {
    const rawOrgId = req.params.orgId;
    const organizationId: string = Array.isArray(rawOrgId)
      ? (rawOrgId[0] ?? "")
      : (rawOrgId ?? "");

    const createdBy = req.user?._id!;
    const role = req.user?.role!;

    const { name, description, priority, isActive } = req.body ?? {};

    const issueCategory = await createIssueCategoryForOrg({
      organizationId,
      role,
      createdBy,
      name,
      description,
      priority,
      isActive,
    });

    return res.status(201).json({
      status: "success",
      message: "Issue category created successfully",
      data: issueCategory,
    });
  } catch (error) {
    return next(error);
  }
};

export const getIssueCategories: RequestHandler = async (req, res, next) => {
  try {
    const rawOrgId = req.params.orgId;
    const organizationId: string = Array.isArray(rawOrgId)
      ? (rawOrgId[0] ?? "")
      : (rawOrgId ?? "");

    const categories = await getIssueCategoriesFromOrg({
      organizationId,
      includeInactive: true,
    });

    return res.status(200).json({
      status: "success",
      message: "Issue categories fetched successfully",
      data: categories,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateIssueCategory: RequestHandler = async (req, res, next) => {
  try {
    const { name, description, priority, isActive } = req.body ?? {};
    const category = await updateIssueCategoryForOrg({
      organizationId: getParamString(req.params.orgId),
      categoryId: getParamString(req.params.categoryId),
      actorId: req.user!._id.toString(),
      role: req.user!.role,
      name,
      description,
      priority,
      isActive,
    });
    return res.status(200).json({
      status: "success",
      message: "Issue category updated successfully",
      data: category,
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteIssueCategory: RequestHandler = async (req, res, next) => {
  try {
    await deleteIssueCategoryFromOrg({
      organizationId: getParamString(req.params.orgId),
      categoryId: getParamString(req.params.categoryId),
      actorId: req.user!._id.toString(),
      role: req.user!.role,
    });
    return res.status(200).json({
      status: "success",
      message: "Issue category deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};
