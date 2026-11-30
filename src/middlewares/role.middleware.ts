
import { Request, Response, NextFunction } from "express";
import { UserRole } from "../types/index.js";
import AppError from "../utils/AppError.js";

const authorizeRoles = (...allowedRoles: UserRole[]) => {
  return (
    req: Request,
    _res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      next(new AppError(401, "Unauthorized"));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError(403, "Forbidden: Insufficient permissions"));
      return;
    }

    next();
  };
};

export default authorizeRoles;
