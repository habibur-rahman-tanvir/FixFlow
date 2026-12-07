import type { RequestHandler } from "express";
import type { Role, UserStatus } from "../dto/user/user.dto.js";
import jwt from "jsonwebtoken";

const verifyAccess = (
  roleArr?: Role | Role[],
  userStatue?: UserStatus | UserStatus[],
): RequestHandler => {
  const roles: Role[] = roleArr
    ? Array.isArray(roleArr)
      ? roleArr
      : [roleArr]
    : ["visitor", "member", "admin", "manager", "technician"];

  const statuses: UserStatus[] = userStatue
    ? Array.isArray(userStatue)
      ? userStatue
      : [userStatue]
    : ["active", "suspended", "deleted"];

  const secret = process.env.JWT_SECRET || "JWT_SECRET";

  return (req, res, next) => {
    let token;
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      [, token] = req.headers.authorization.split(" ");
    }

    if (!token) return res.status(401).set("X-Token-Expired", "true").end();

    let decoded: any;
    try {
      decoded = jwt.verify(token, secret);
    } catch {
      return res.status(401).set("X-Token-Expired", "true").end();
    }

    if (
      !(roles.includes(decoded.role) && statuses.includes(decoded.userStatus))
    )
      return res
        .status(403)
        .json({ message: "You have no permission to access" });

    req.user = {
      _id: decoded._id,
      email: decoded.email,
      role: decoded.role,
      userStatus: decoded.userStatus,
    };

    next();
  };
};

export default verifyAccess;
