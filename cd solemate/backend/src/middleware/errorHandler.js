import { logger } from "../utils/logger.js";

export function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error);

  const status = Number.isInteger(error.status)
    ? error.status
    : Number.isInteger(error.statusCode)
      ? error.statusCode
      : 500;

  if (status >= 500) logger.error(error);
  res.status(status).json({
    error: status >= 500 ? "Internal server error" : error.message,
  });
}
