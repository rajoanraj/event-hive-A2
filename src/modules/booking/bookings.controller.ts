import type { NextFunction, Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { bookingService } from "./bookings.service";

// * Create Booking API
const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await bookingService.createBookingIntoDB(
      req.body,
      req.user.id,
    );
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    next(error);
  }
};

//* Get All Bookings API
const getAllOwnBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await bookingService.getAllOwnBookingsFromDB(req.user.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};

//* Cancel Booking API
const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await bookingService.cancelBookingFromDB(
      req.params.id as string,
      req.user.id,
    );
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    next(error);
  }
};

export const bookingController = {
  createBooking,
  getAllOwnBookings,
  cancelBooking,
};
