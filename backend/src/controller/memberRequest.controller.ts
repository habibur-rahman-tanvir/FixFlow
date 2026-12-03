import type { RequestHandler } from "express";
import mongoose from "mongoose";
import { AppError } from "../error/App.error.js";
import { MemberRequestModel } from "../model/request/memberRequest.model.js";
import { OrganizationModel } from "../model/organization.model.js";
import { UserModel } from "../model/user.model.js";

export const sendMemberInvitation: RequestHandler = async (req, res) => {
  const { organizationId, visitorId } = req.body ?? {};

  if (
    typeof organizationId !== "string" ||
    !mongoose.Types.ObjectId.isValid(organizationId) ||
    typeof visitorId !== "string" ||
    !mongoose.Types.ObjectId.isValid(visitorId)
  ) {
    throw new AppError("Valid organization and visitor ids are required", 400);
  }

  const organization = await OrganizationModel.findOne({
    _id: organizationId,
    manager: req.user!._id,
  }).select("_id");

  if (!organization) {
    throw new AppError("Organization not found or you are not its manager", 404);
  }

  const visitor = await UserModel.findOne({
    _id: visitorId,
    role: "visitor",
    userStatus: "active",
  }).select("_id");

  if (!visitor) {
    throw new AppError("Active visitor not found", 404);
  }

  const existingRequest = await MemberRequestModel.findOne({
    organization: organizationId,
    visitor: visitorId,
    type: "invitation",
    status: "pending",
  }).select("_id");

  if (existingRequest) {
    throw new AppError("A pending invitation already exists for this visitor", 409);
  }

  const memberRequest = await MemberRequestModel.create({
    organization: organizationId,
    visitor: visitorId,
    requestedBy: req.user!._id,
    type: "invitation",
  });

  return res.status(201).json({
    status: "success",
    message: "Member invitation sent successfully",
    data: memberRequest,
  });
};

export const getPendingMemberInvitations: RequestHandler = async (req, res) => {
  const rawOrganizationId = req.params.organizationId;
  const organizationId = Array.isArray(rawOrganizationId)
    ? rawOrganizationId[0]
    : rawOrganizationId;

  if (!organizationId || !mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Valid organization id is required", 400);
  }

  const organization = await OrganizationModel.findOne({
    _id: organizationId,
    manager: req.user!._id,
  }).select("_id");

  if (!organization) {
    throw new AppError("Organization not found or you are not its manager", 404);
  }

  const requests = await MemberRequestModel.find({
    organization: organizationId,
    type: "invitation",
    status: "pending",
  })
    .populate("visitor", "name email avatar")
    .sort({ createdAt: -1 })
    .lean();

  return res.status(200).json({
    status: "success",
    message: "Pending member invitations fetched successfully",
    data: requests,
  });
};

export const cancelMemberInvitation: RequestHandler = async (req, res) => {
  const rawRequestId = req.params.requestId;
  const requestId = Array.isArray(rawRequestId) ? rawRequestId[0] : rawRequestId;

  if (!requestId || !mongoose.Types.ObjectId.isValid(requestId)) {
    throw new AppError("Valid member request id is required", 400);
  }

  const memberRequest = await MemberRequestModel.findOne({
    _id: requestId,
    type: "invitation",
    status: "pending",
  });

  if (!memberRequest) {
    throw new AppError("Pending member invitation not found", 404);
  }

  const organization = await OrganizationModel.findOne({
    _id: memberRequest.organization,
    manager: req.user!._id,
  }).select("_id");

  if (!organization) {
    throw new AppError("You are not the manager of this organization", 403);
  }

  memberRequest.status = "cancelled";
  await memberRequest.save();

  return res.status(200).json({
    status: "success",
    message: "Member invitation cancelled successfully",
    data: memberRequest,
  });
};
