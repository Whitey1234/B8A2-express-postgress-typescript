
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { IJwtPayload } from "../types/index.js";
import AppError from "../utils/AppError.js";

const authMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AppError(401, "Unauthorized: Token is required");
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : authHeader.trim();

    if (!token) {
      throw new AppError(401, "Unauthorized: Invalid token");
    }

    const decoded = jwt.verify(token, env.jwtSecret);

    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "number" ||
      !["attendee", "organizer"].includes(decoded.role as string)
    ) {
      throw new AppError(401, "Unauthorized: Invalid token");
    }

    req.user = {
      id: decoded.id,
      role: decoded.role as IJwtPayload["role"],
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }

    next(new AppError(401, "Unauthorized: Invalid or expired token"));
  }
};

export default authMiddleware;
