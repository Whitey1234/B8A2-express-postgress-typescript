
import { Request, Response, NextFunction } from "express";
import { ZodType } from "zod";

const validateRequest = <T extends ZodType>(schema: T) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
      return;
    }

    req.body = (result.data as { body: unknown }).body;
    next();
  };
};

export default validateRequest;
