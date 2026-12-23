import type { NextFunction, Request, Response } from "express";
import AppError from "../../utils/appError";
import sendResponse from "../../utils/sendResponse";
import { authService } from "./auth.service";

const signUp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password, role } = req.body;

    // Required field validation
    if (!name?.trim() || !email?.trim() || !password?.trim()) {
      throw new AppError(400, "Name, email and password are required!");
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      throw new AppError(400, "Invalid email format!");
    }

    // Role validation
    if (role !== undefined && !["attendee", "organizer"].includes(role)) {
      throw new AppError(400, "Invalid role!");
    }
    const result = await authService.signUpIntoDB(req.body);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    next(error);
  }
};

const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // 1. Required field validation
    const { email, password } = req.body;
    if (!email?.trim() || !password?.trim()) {
      throw new AppError(400, "Email and password are required!");
    }

    // 2. Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      throw new AppError(400, "Invalid email format!");
    }

    const result = await authService.loginIntoDB(req.body);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};

export const authController = { signUp, login };
