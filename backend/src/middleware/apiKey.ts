import type { RequestHandler } from "express";
import { config } from "../lib/config";
import { UnauthorizedError } from "../errors/AppError";

const WRITE_METHODS = new Set(["POST", "PATCH", "PUT", "DELETE"]);

export const apiKeyGuard: RequestHandler = (req, _res, next) => {
  if (!WRITE_METHODS.has(req.method)) return next();
  if (!config.API_KEY) return next();
  if (req.header("x-api-key") !== config.API_KEY) return next(new UnauthorizedError());
  return next();
};
