import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { bookingController } from "./bookings.controller";

const router = Router();
router.post(
  "/",
  auth("attendee", "organizer"),
  bookingController.createBooking,

  router.get("/", auth(), bookingController.getAllOwnBookings),
  router.patch("/:id/cancel", auth(), bookingController.cancelBooking),
);

export const bookingRouter = router;
