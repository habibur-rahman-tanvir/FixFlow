import express, { Router } from "express";
import {
  cancelMemberInvitation,
  getPendingMemberInvitations,
  sendMemberInvitation,
} from "../controller/memberRequest.controller.js";
import verifyAccess from "../middleware/verifyAccess.middleware.js";

const memberRequestRouter: Router = express.Router();

memberRequestRouter.post(
  "/invitations",
  verifyAccess(["manager"]),
  sendMemberInvitation,
);
memberRequestRouter.get(
  "/organizations/:organizationId/invitations",
  verifyAccess(["manager"]),
  getPendingMemberInvitations,
);
memberRequestRouter.delete(
  "/:requestId",
  verifyAccess(["manager"]),
  cancelMemberInvitation,
);

export default memberRequestRouter;
