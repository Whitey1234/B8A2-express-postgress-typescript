
import { Request, Response, NextFunction, ErrorRequestHandler } from "express";
import AppError from "../utils/AppError.js";

const errorHandler: ErrorRequestHandler = (
  error: Error,
 _req: Request,
  res: Response,
  next: NextFunction
) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  console.error(error);

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};

export default errorHandler;
