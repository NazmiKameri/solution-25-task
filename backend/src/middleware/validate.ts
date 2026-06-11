import type { RequestHandler } from "express";
import { ZodError, type ZodTypeAny } from "zod";
import { ValidationError } from "../errors/AppError";

interface Schemas {
  body?: ZodTypeAny;
  params?: ZodTypeAny;
  query?: ZodTypeAny;
}

export const validate =
  (schemas: Schemas): RequestHandler =>
  (req, _res, next) => {
    try {
      if (schemas.params) schemas.params.parse(req.params);
      if (schemas.body) req.body = schemas.body.parse(req.body);
      if (schemas.query) {
        (req as unknown as { validatedQuery: unknown }).validatedQuery = schemas.query.parse(req.query);
      }
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const details = err.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        }));
        return next(new ValidationError(details));
      }
      return next(err);
    }
  };
