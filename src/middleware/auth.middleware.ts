import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { pool } from "../config/db";
import type { Role } from "../types";
import sendResponse from "../utils/sendResponse";
import AppError from "../utils/appError";
import config from "../config/index";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      //* check token exists or not
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        return sendResponse(res, {
          statusCode: 401,
          success: false,
          message: "Unauthorized access",
        });
      }

      const token = authHeader?.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : authHeader;
      if (!token) {
        return sendResponse(res, {
          statusCode: 401,
          success: false,
          message: "Unauthorized access",
        });
      }

      //*   verify token
      const decode = jwt.verify(
        token as string,
        config.jwtSecret,
      ) as JwtPayload;

      //*   check user exists or not ?
      const userResponse = await pool.query(
        `
    SELECT * FROM users WHERE id=$1
    `,
        [decode.id],
      );
      const user = userResponse.rows[0];
      if (userResponse.rowCount === 0) {
        throw new AppError(404, "User not found!");
      }

      //*   check role permission
      if (roles.length && !roles.includes(user.role)) {
        return sendResponse(res, {
          statusCode: 403,
          success: false,
          message: "Forbidden",
        });
      }
      req.user = decode;

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;
