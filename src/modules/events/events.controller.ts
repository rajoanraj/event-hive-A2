import type { NextFunction, Request, Response } from "express";
import { allowedUpdateFields } from "../../utils";
import AppError from "../../utils/appError";
import sendResponse from "../../utils/sendResponse";
import { eventsService } from "./events.service";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, description, category, date, location, total_seats, price } =
      req.body;
    if (
      !title ||
      !description ||
      !category ||
      !location ||
      !date ||
      total_seats == null ||
      total_seats <= 0 ||
      price == null ||
      price < 0
    ) {
      throw new AppError(400, "All fields are required");
    }
    const result = await eventsService.createEventsIntoDB(
      req.body,
      req.user.id,
    );

    return sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    next(error);
  }
};

const getEvents = async (req: Request, res: Response) => {
  try {
    const result = await eventsService.getEventsFromDB(
      req.query.search as string,
    );

    return sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error.message,
      error: error,
    });
  }
};

const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const result = await eventsService.getSingleEventFromDB(
      req.params.id as string,
    );
    return sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error.message,
      error: error,
    });
  }
};

// * Update events
const updateEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    // Empty body check
    if (Object.keys(req.body).length === 0) {
      throw new AppError(400, "Request body cannot be empty");
    }

    // Invalid fields check
    const requestedFields = Object.keys(req.body);
    const invalidFields = requestedFields.filter(
      (field) => !allowedUpdateFields.includes(field),
    );
    if (invalidFields.length > 0) {
      throw new AppError(400, "Invalid fields provided");
    }

    // Invalid values check
    if (
      req.body.total_seats !== undefined &&
      (!Number.isInteger(req.body.total_seats) || req.body.total_seats <= 0)
    ) {
      throw new AppError(400, "Total seats must be a positive integer");
    }

    if (req.body.price !== undefined && Number(req.body.price) < 0) {
      throw new AppError(400, "Price cannot be negative");
    }

    // Service call
    const result = await eventsService.updateEventIntoDB(
      req.body,
      req.params.id as string,
      req.user.id,
    );
    return sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    next(error);
  }
};

const eventDelete = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await eventsService.deleteEventFromDB(
      req.params.id as string,
      req.user.id,
    );

    return sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};

export const eventsController = {
  createEvent,
  getEvents,
  getSingleEvent,
  updateEvents,
  eventDelete,
};
