import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/appError";

const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let statusCode = 500;
  let message = "Internal Server Error";

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message || "Internal server error!";
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

export default errorHandler;
